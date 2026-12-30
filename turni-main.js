/* TurniApp Pro — turni, calendario e interfaccia principale (logica invariata). */
        // Gestione Installazione PWA (Chrome / Android)
        let deferredPrompt;
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            deferredPrompt = e;
            const installBtn = document.getElementById('installBtn');
            if (installBtn) {
                installBtn.classList.remove('hidden');
            }
        });

        function installApp() {
            if (!deferredPrompt) {
                alert("L'installazione automatica è già attiva o non supportata da questo browser. Usa le istruzioni manuali qui sotto!");
                return;
            }
            deferredPrompt.prompt();
            deferredPrompt.userChoice.then((choiceResult) => {
                if (choiceResult.outcome === 'accepted') {
                    console.log('Utente ha accettato l installazione');
                }
                deferredPrompt = null;
                document.getElementById('installBtn').classList.add('hidden');
            });
        }

        // Il Service Worker deve essere un file separato servito via HTTPS.
        // La registrazione da Blob non è supportata in modo affidabile dai browser.

        let shifts = [];
        try {
            const savedShifts = JSON.parse(localStorage.getItem('shifts') || '[]');
            shifts = Array.isArray(savedShifts) ? savedShifts : [];
        } catch (e) {
            shifts = [];
        }
        let hourlyRate = parseFloat(localStorage.getItem('hourlyRate')) || 12.0;
        let nightHourlyRate = parseFloat(localStorage.getItem('nightHourlyRate')) || 15.0;
        let rainHourlyRate = parseFloat(localStorage.getItem('rainHourlyRate')) || 14.0;
        let editingShiftId = null;

        document.getElementById('hourlyRate').value = hourlyRate;
        document.getElementById('nightHourlyRate').value = nightHourlyRate;
        document.getElementById('rainHourlyRate').value = rainHourlyRate;
        
        const now = new Date();
        const currentMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        
        document.getElementById('filterMonthHome').value = currentMonthStr;
        document.getElementById('filterMonthCalendar').value = currentMonthStr;
        document.getElementById('shiftDate').value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

        function getRate(type) {
            if (type === 'Giorno') return hourlyRate;
            if (type === 'Notte') return nightHourlyRate;
            return rainHourlyRate;
        }

        function syncMonth(monthValue) {
            document.getElementById('filterMonthHome').value = monthValue;
            document.getElementById('filterMonthCalendar').value = monthValue;
            renderApp();
        }

        function updateSettings() {
            hourlyRate = parseFloat(document.getElementById('hourlyRate').value) || 0;
            nightHourlyRate = parseFloat(document.getElementById('nightHourlyRate').value) || 0;
            rainHourlyRate = parseFloat(document.getElementById('rainHourlyRate').value) || 0;
            
            localStorage.setItem('hourlyRate', hourlyRate);
            localStorage.setItem('nightHourlyRate', nightHourlyRate);
            localStorage.setItem('rainHourlyRate', rainHourlyRate);
            renderApp();
        }

        // Protegge i testi inseriti dall'utente quando vengono mostrati nella pagina.
        function escapeHTML(value) {
            return String(value ?? '').replace(/[&<>"']/g, ch => ({
                '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
            })[ch]);
        }

        function editShift(id) {
            const shift = shifts.find(s => s.id === id);
            if (!shift) return;
            editingShiftId = id;
            document.getElementById('shiftDate').value = shift.date;
            document.getElementById('shiftType').value = shift.type;
            document.getElementById('shiftHours').value = shift.hours;
            document.getElementById('shiftCantiere').value = shift.cantiere || '';
            document.getElementById('shiftNotes').value = shift.notes || '';
            document.getElementById('saveShiftBtn').textContent = 'Aggiorna Turno';
            document.getElementById('cancelEditBtn').classList.remove('hidden');
            switchTab('calendar');
            document.getElementById('shiftForm').scrollIntoView({ behavior: 'smooth' });
        }

        function cancelEdit() {
            editingShiftId = null;
            document.getElementById('shiftForm').reset();
            document.getElementById('shiftDate').value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
            document.getElementById('shiftHours').value = 8;
            document.getElementById('saveShiftBtn').textContent = 'Salva Turno';
            document.getElementById('cancelEditBtn').classList.add('hidden');
        }

        function addShift(e) {
            e.preventDefault();
            const date = document.getElementById('shiftDate').value;
            const type = document.getElementById('shiftType').value;
            const hours = parseFloat(document.getElementById('shiftHours').value);
            const cantiere = document.getElementById('shiftCantiere').value.trim();
            const notes = document.getElementById('shiftNotes').value.trim();

            if (!date || !Number.isFinite(hours) || hours <= 0 || hours > 24) {
                alert('Controlla la data e inserisci un numero di ore valido (massimo 24).');
                return;
            }
            if (editingShiftId !== null) {
                const index = shifts.findIndex(s => s.id === editingShiftId);
                if (index !== -1) shifts[index] = { ...shifts[index], date, type, hours, cantiere, notes };
                editingShiftId = null;
                document.getElementById('saveShiftBtn').textContent = 'Salva Turno';
                document.getElementById('cancelEditBtn').classList.add('hidden');
            } else {
                shifts.push({ id: Date.now(), date, type, hours, cantiere, notes });
            }
            document.getElementById('shiftNotes').value = '';
            document.getElementById('shiftCantiere').value = '';
            saveAndRender();
            if (window.TurniAssistant) TurniAssistant.react(type === 'Notte' ? 'night' : type === 'Pioggia' ? 'rain' : 'saved');
        }

        function deleteShift(id) {
            if (!confirm('Vuoi eliminare questo turno?')) return;
            shifts = shifts.filter(s => s.id !== id);
            if (editingShiftId === id) cancelEdit();
            saveAndRender();
        }

        function saveAndRender() {
            localStorage.setItem('shifts', JSON.stringify(shifts));
            renderApp();
        }

        function renderApp() {
            const selectedMonth = document.getElementById('filterMonthHome').value;
            const listContainer = document.getElementById('shiftsList');
            listContainer.innerHTML = '';

            const filteredShifts = shifts.filter(s => s.date.startsWith(selectedMonth));
            filteredShifts.sort((a, b) => new Date(b.date) - new Date(a.date));

            let totalH = 0;
            let totalEarnings = 0;
            let countG = 0, countN = 0, countR = 0;

            if (filteredShifts.length === 0) {
                listContainer.innerHTML = '<p class="text-sm text-slate-400 text-center py-4">Nessun turno registrato in questo mese.</p>';
            } else {
                filteredShifts.forEach(shift => {
                    totalH += shift.hours;
                    const rate = getRate(shift.type);
                    totalEarnings += shift.hours * rate;

                    if (shift.type === 'Giorno') countG += shift.hours;
                    else if (shift.type === 'Notte') countN += shift.hours;
                    else if (shift.type === 'Pioggia') countR += shift.hours;

                    let badgeColor, icon;
                    if (shift.type === 'Giorno') {
                        badgeColor = 'bg-amber-100 text-amber-800';
                        icon = '☀️';
                    } else if (shift.type === 'Notte') {
                        badgeColor = 'bg-indigo-100 text-indigo-800';
                        icon = '🌙';
                    } else {
                        badgeColor = 'bg-cyan-100 text-cyan-800';
                        icon = '🌧️';
                    }

                    const cantiereHtml = shift.cantiere ? `<p class="text-xs text-indigo-600 font-medium mt-1">📍 ${escapeHTML(shift.cantiere)}</p>` : '';
                    const notesHtml = shift.notes ? `<p class="text-xs text-slate-500 mt-0.5 italic">📝 ${escapeHTML(shift.notes)}</p>` : '';

                    const item = document.createElement('div');
                    item.className = 'flex items-start justify-between p-3 bg-slate-50 rounded-lg border border-slate-100 text-sm';
                    item.innerHTML = `
                        <div class="flex-1 pr-2">
                            <span class="font-medium text-slate-700">${escapeHTML(formatDate(shift.date))}</span>
                            <div class="flex items-center gap-2 mt-1">
                                <span class="px-2 py-0.5 rounded-full text-xs font-semibold ${badgeColor}">${icon} ${shift.type}</span>
                                <span class="text-slate-500">${shift.hours} ore (€${rate}/h)</span>
                            </div>
                            ${cantiereHtml}
                            ${notesHtml}
                        </div>
                        <div class="flex flex-col gap-1">
                            <button onclick="editShift(${shift.id})" class="text-indigo-600 hover:text-indigo-800 p-1 text-xs font-medium">Modifica</button>
                            <button onclick="deleteShift(${shift.id})" class="text-rose-400 hover:text-rose-600 p-1 text-xs font-medium">Elimina</button>
                        </div>
                    `;
                    listContainer.appendChild(item);
                });
            }

            document.getElementById('homeTotalHours').innerText = totalH + ' h';
            document.getElementById('homeTotalEarnings').innerText = '€ ' + totalEarnings.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
            document.getElementById('homeTotalShifts').innerText = filteredShifts.length;

            document.getElementById('countGiorno').innerText = countG + 'h';
            document.getElementById('countNotte').innerText = countN + 'h';
            document.getElementById('countPioggia').innerText = countR + 'h';

            renderCalendar(selectedMonth);
        }

        function renderCalendar(selectedMonth) {
            const calendarGrid = document.getElementById('calendarGrid');
            calendarGrid.innerHTML = '';

            const [year, month] = selectedMonth.split('-').map(Number);
            const firstDay = new Date(year, month - 1, 1);
            let startingDay = firstDay.getDay();
            startingDay = startingDay === 0 ? 6 : startingDay - 1;

            const totalDays = new Date(year, month, 0).getDate();
            const shiftMap = {};
            shifts.forEach(s => {
                if (s.date.startsWith(selectedMonth)) {
                    if (!shiftMap[s.date]) shiftMap[s.date] = [];
                    shiftMap[s.date].push(s);
                }
            });

            for (let i = 0; i < startingDay; i++) {
                const emptyCell = document.createElement('div');
                emptyCell.className = 'h-11';
                calendarGrid.appendChild(emptyCell);
            }

            for (let day = 1; day <= totalDays; day++) {
                const dayStr = String(day).padStart(2, '0');
                const monthStr = String(month).padStart(2, '0');
                const dateKey = `${year}-${monthStr}-${dayStr}`;
                
                const dayShifts = shiftMap[dateKey] || [];
                const shift = dayShifts[0];
                const cell = document.createElement('div');
                let baseClasses = "h-11 flex flex-col items-center justify-center rounded-lg text-xs font-medium cursor-pointer transition border ";
                
                if (shift) {
                    const hasDetail = dayShifts.some(s => s.cantiere || s.notes) ? ' <span class="text-[8px]" title="Dettagli presenti">📌</span>' : '';
                    const extraCount = dayShifts.length > 1 ? ` +${dayShifts.length - 1}` : '';
                    if (shift.type === 'Giorno') {
                        cell.className = baseClasses + "bg-amber-50 border-amber-200 text-amber-900 hover:bg-amber-100 shadow-sm";
                        cell.innerHTML = `<span class="font-bold">${day}</span><span class="text-[9px] text-amber-700">☀️ ${dayShifts.reduce((sum, s) => sum + Number(s.hours || 0), 0)}h${extraCount}${hasDetail}</span>`;
                    } else if (shift.type === 'Notte') {
                        cell.className = baseClasses + "bg-indigo-50 border-indigo-200 text-indigo-900 hover:bg-indigo-100 shadow-sm";
                        cell.innerHTML = `<span class="font-bold">${day}</span><span class="text-[9px] text-indigo-700">🌙 ${dayShifts.reduce((sum, s) => sum + Number(s.hours || 0), 0)}h${extraCount}${hasDetail}</span>`;
                    } else {
                        cell.className = baseClasses + "bg-cyan-50 border-cyan-200 text-cyan-900 hover:bg-cyan-100 shadow-sm";
                        cell.innerHTML = `<span class="font-bold">${day}</span><span class="text-[9px] text-cyan-700">🌧️ ${dayShifts.reduce((sum, s) => sum + Number(s.hours || 0), 0)}h${extraCount}${hasDetail}</span>`;
                    }
                } else {
                    cell.className = baseClasses + "bg-slate-50 border-slate-100 text-slate-600 hover:bg-slate-100";
                    cell.innerHTML = `<span class="font-semibold">${day}</span>`;
                }

                cell.onclick = () => {
                    document.getElementById('shiftDate').value = dateKey;
                    switchTab('calendar');
                    document.getElementById('shiftForm').scrollIntoView({ behavior: 'smooth' });
                };

                calendarGrid.appendChild(cell);
            }
        }

        function formatDate(dateString) {
            const options = { weekday: 'short', day: 'numeric', month: 'short' };
            return new Date(dateString + 'T00:00:00').toLocaleDateString('it-IT', options);
        }

        // --- Logica Assistente AI ---
        function handleAIKeyPress(e) {
            if (e.key === 'Enter') {
                sendAIQuery();
            }
        }

        function addAIMessage(text, sender = 'ai') {
            const chatBox = document.getElementById('aiChatBox');
            const msgDiv = document.createElement('div');
            
            if (sender === 'user') {
                msgDiv.className = 'bg-indigo-600 text-white p-2.5 rounded-lg max-w-[85%] self-end ml-auto leading-relaxed';
            } else {
                msgDiv.className = 'bg-indigo-50 text-indigo-900 p-2.5 rounded-lg max-w-[85%] self-start leading-relaxed';
            }
            msgDiv.innerText = text;
            chatBox.appendChild(msgDiv);
            chatBox.scrollTop = chatBox.scrollHeight;
        }

        function askAICommand(command) {
            const selectedMonth = document.getElementById('filterMonthHome').value;
            const filteredShifts = shifts.filter(s => s.date.startsWith(selectedMonth));

            if (command === 'riassunto') {
                addAIMessage("📊 Dammi un riassunto del mese.", 'user');
                if (filteredShifts.length === 0) {
                    setTimeout(() => addAIMessage("Nel mese selezionato non ci sono turni registrati."), 400);
                } else {
                    let totalH = filteredShifts.reduce((acc, s) => acc + s.hours, 0);
                    let totalE = filteredShifts.reduce((acc, s) => acc + (s.hours * getRate(s.type)), 0);
                    setTimeout(() => addAIMessage(`Per il mese di ${selectedMonth} hai registrato ${filteredShifts.length} turni, per un totale di ${totalH} ore e un guadagno stimato di € ${totalE.toLocaleString('it-IT', {minimumFractionDigits: 2})}.`), 400);
                }
            } else if (command === 'notturni') {
                addAIMessage("🌙 Qual è il bilancio dei turni notturni?", 'user');
                const nightShifts = filteredShifts.filter(s => s.type === 'Notte');
                let nightH = nightShifts.reduce((acc, s) => acc + s.hours, 0);
                let nightE = nightH * nightHourlyRate;
                setTimeout(() => addAIMessage(`Hai fatto ${nightShifts.length} turni di notte questo mese, per un totale di ${nightH} ore e un compenso notturno di € ${nightE.toLocaleString('it-IT', {minimumFractionDigits: 2})} (tariffa: €${nightHourlyRate}/h).`), 400);
            } else if (command === 'cantieri') {
                addAIMessage("📍 Mostrami i cantieri del mese.", 'user');
                const cantieriList = [...new Set(filteredShifts.map(s => s.cantiere).filter(Boolean))];
                if (cantieriList.length === 0) {
                    setTimeout(() => addAIMessage("Nessun cantiere specificato nei turni di questo mese."), 400);
                } else {
                    let report = "Cantieri registrati:\n" + cantieriList.map(c => {
                        let cShifts = filteredShifts.filter(s => s.cantiere === c);
                        let cH = cShifts.reduce((acc, s) => acc + s.hours, 0);
                        return `- ${c}: ${cShifts.length} turni (${cH} ore)`;
                    }).join('\n');
                    setTimeout(() => addAIMessage(report), 400);
                }
            } else if (command === 'consiglio') {
                addAIMessage("💡 Dammi un consiglio sui turni.", 'user');
                setTimeout(() => {
                    let totalH = filteredShifts.reduce((acc, s) => acc + s.hours, 0);
                    if (totalH > 160) {
                        addAIMessage("⚠️ Hai superato le 160 ore questo mese! Ricordati di riposare adeguatamente.");
                    } else if (totalH === 0) {
                        addAIMessage("📅 Il mese è ancora vuoto! Inizia ad aggiungere i tuoi turni nella sezione Turni.");
                    } else {
                        addAIMessage("👍 Il tuo carico di ore sembra equilibrato. Continua così!");
                    }
                }, 400);
            }
        }

        function sendAIQuery() {
            const input = document.getElementById('aiInput');
            const query = input.value.trim();
            if (!query) return;

            addAIMessage(query, 'user');
            input.value = '';

            const selectedMonth = document.getElementById('filterMonthHome').value;
            const filteredShifts = shifts.filter(s => s.date.startsWith(selectedMonth));
            const qLower = query.toLowerCase();

            setTimeout(() => {
                if (qLower.includes('guadagno') || qLower.includes('soldi') || qLower.includes('euro') || qLower.includes('stipendio')) {
                    let totalE = filteredShifts.reduce((acc, s) => acc + (s.hours * getRate(s.type)), 0);
                    addAIMessage(`Il guadagno stimato per il mese selezionato è di € ${totalE.toLocaleString('it-IT', {minimumFractionDigits: 2})}.`);
                } else if (qLower.includes('cantiere') || qLower.includes('cantieri')) {
                    const cantieriList = [...new Set(filteredShifts.map(s => s.cantiere).filter(Boolean))];
                    if (cantieriList.length === 0) {
                        addAIMessage("Non ci sono cantieri specificati questo mese.");
                    } else {
                        addAIMessage(`I cantieri attivi questo mese sono: ${cantieriList.join(', ')}.`);
                    }
                } else if (qLower.includes('ore') || qLower.includes('quante')) {
                    let totalH = filteredShifts.reduce((acc, s) => acc + s.hours, 0);
                    addAIMessage(`Hai totalizzato ${totalH} ore questo mese.`);
                } else {
                    addAIMessage("Ho analizzato la tua richiesta. Puoi chiedermi informazioni sui 'cantieri', sulle 'ore' o sul 'guadagno', oppure usare i pulsanti rapidi!");
                }
            }, 400);
        }

        // --- Funzioni Export e Backup ---
        function exportCSV() {
            const selectedMonth = document.getElementById('filterMonthHome').value;
            const filteredShifts = shifts.filter(s => s.date.startsWith(selectedMonth));
            if (filteredShifts.length === 0) {
                alert('Nessun turno da esportare per il mese selezionato.');
                return;
            }
            let csvContent = "data:text/csv;charset=utf-8,\uFEFFData,Tipo,Ore,Cantiere,TariffaOraria,Compenso,Note\r\n";
            filteredShifts.forEach(shift => {
                const rate = getRate(shift.type);
                const compenso = shift.hours * rate;
                const csvCell = value => `"${String(value ?? '').replace(/"/g, '""')}"`;
                csvContent += [shift.date, shift.type, shift.hours, shift.cantiere || '', rate, compenso, shift.notes || ''].map(csvCell).join(',') + "\r\n";
            });
            const encodedUri = encodeURI(csvContent);
            const link = document.createElement("a");
            link.setAttribute("href", encodedUri);
            link.setAttribute("download", `turni_${selectedMonth}.csv`);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }

        function exportJSON() {
            const data = {
                shifts: shifts,
                hourlyRate: hourlyRate,
                nightHourlyRate: nightHourlyRate,
                rainHourlyRate: rainHourlyRate,
                plannedShifts: loadArray('plannedShifts'),
                savedDocuments: loadArray('savedDocuments'),
                savedPayslips: loadArray('savedPayslips')
            };
            const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(data, null, 2));
            const downloadAnchor = document.createElement('a');
            downloadAnchor.setAttribute("href", dataStr);
            downloadAnchor.setAttribute("download", `turniapp_backup_${new Date().toISOString().slice(0,10)}.json`);
            document.body.appendChild(downloadAnchor);
            downloadAnchor.click();
            downloadAnchor.remove();
        }

        function importJSON(event) {
            const file = event.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = function(e) {
                try {
                    const imported = JSON.parse(e.target.result);
                    if (imported.shifts && Array.isArray(imported.shifts) &&
                        imported.shifts.every(s => s && typeof s.date === 'string' &&
                            ['Giorno', 'Notte', 'Pioggia'].includes(s.type) &&
                            Number.isFinite(Number(s.hours)) && Number(s.hours) > 0 && Number(s.hours) <= 24)) {
                        shifts = imported.shifts.map(s => ({ ...s, id: Number(s.id) || Date.now() + Math.random(), hours: Number(s.hours) }));
                        if (imported.hourlyRate !== undefined) {
                            hourlyRate = parseFloat(imported.hourlyRate);
                            document.getElementById('hourlyRate').value = hourlyRate;
                            localStorage.setItem('hourlyRate', hourlyRate);
                        }
                        if (imported.nightHourlyRate !== undefined) {
                            nightHourlyRate = parseFloat(imported.nightHourlyRate);
                            document.getElementById('nightHourlyRate').value = nightHourlyRate;
                            localStorage.setItem('nightHourlyRate', nightHourlyRate);
                        }
                        if (imported.rainHourlyRate !== undefined) {
                            rainHourlyRate = parseFloat(imported.rainHourlyRate);
                            document.getElementById('rainHourlyRate').value = rainHourlyRate;
                            localStorage.setItem('rainHourlyRate', rainHourlyRate);
                        }
                        if (Array.isArray(imported.plannedShifts)) { plannedShifts = imported.plannedShifts; localStorage.setItem('plannedShifts', JSON.stringify(plannedShifts)); }
                        if (Array.isArray(imported.savedDocuments)) { savedDocuments = imported.savedDocuments; localStorage.setItem('savedDocuments', JSON.stringify(savedDocuments)); }
                        if (Array.isArray(imported.savedPayslips)) { localStorage.setItem('savedPayslips', JSON.stringify(imported.savedPayslips)); }
                        saveAndRender();
                        if (typeof renderPlanned === 'function') renderPlanned();
                        if (typeof renderDocuments === 'function') renderDocuments();
                        alert('Backup ripristinato con successo!');
                    } else {
                        alert('Il file di backup non è valido.');
                    }
                } catch (err) {
                    alert('Errore durante la lettura del file JSON.');
                }
            };
            reader.readAsText(file);
        }

        // Avvio completo gestito in fondo allo script.
