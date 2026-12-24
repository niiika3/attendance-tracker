var students = [ //список студентов
    { id: 1, name: 'Белая В.В.' },
    { id: 2, name: 'Каретникова А.' },
    { id: 3, name: 'Платунова Е.' },
    { id: 4, name: 'Теременко А.' },
    { id: 5, name: 'Карелин А.' },
    { id: 6, name: 'Иванов Д.' }
];

var KAKA = 'att_3419'; //имя ящика в памяти браузера

window.onload = function() { // при загрузке страницы
    var d = new Date(); // вся дата целиком
    var year = d.getFullYear();
    var month = d.getMonth() + 1;
    var day = d.getDate();
    if (month < 10) month = '0' + month; //добавляем ноль если надо
    if (day < 10) day = '0' + day;
    var todayStr = year + '-' + month + '-' + day;
    document.getElementById('lessonDate').value = todayStr; //вписываем сегодняшнюю дату
    renderTable(); //рисуем таблицу студентов
    loadDay(); //подтягиваем отметки за сегодня
};

function renderTable() { //рисуем таблицу со студентами
    var tbody = document.getElementById('studentsBody');
    tbody.innerHTML = ''; //очищаем чтобы не дублировать
    students.forEach(function(s) {
        var tr = document.createElement('tr');
        tr.innerHTML = '<td>' + s.id + '</td>' +
            '<td>' + s.name + '</td>' +
            '<td><select data-id="' + s.id + '">' +
                '<option value="">—</option>' +
                '<option value="+">+</option>' +
                '<option value="н">н</option>' +
                '<option value="оп">оп</option>' +
            '</select></td>';
        var sel = tr.querySelector('select');
        sel.addEventListener('change', saveDay); //при смене статуса сохр
        tbody.appendChild(tr);
    });
}

function saveDay() { //сохраняем отметки за дату
    var date = document.getElementById('lessonDate').value;
    if (date === '') return;
    var old = localStorage.getItem(KAKA);
    var data;
    if (old === null) {
        data = {};
    } else {
        data = JSON.parse(old); //из строки в объект
    }
    var day = {};
    var sels = document.querySelectorAll('#studentsBody select');
    for (var i = 0; i < sels.length; i++) {
        var sid = sels[i].getAttribute('data-id');
        day[sid] = sels[i].value; //студент = статус
    }
    data[date] = day; //кладем денек в общую папку
    localStorage.setItem(KAKA, JSON.stringify(data)); //упаковываем и сохраняем
}

function loadDay() { //загружаем отметки за выбранную дату
    var date = document.getElementById('lessonDate').value;
    if (date === '') return;
    var sels = document.querySelectorAll('#studentsBody select');
    for (var i = 0; i < sels.length; i++) {
        sels[i].selectedIndex = 0; //сбрасываем все селекты
    }
    var raw = localStorage.getItem(KAKA);
    if (raw === null) return;
    var data = JSON.parse(raw);
    var day = data[date];
    if (day === undefined) return;
    for (var i = 0; i < sels.length; i++) {
        var sid = sels[i].getAttribute('data-id');
        var val = day[sid];
        if (val) {
            sels[i].value = val; //подставляем сохраненный статус
        }
    }
}

function showReport() { //формируем отчет
    var raw = localStorage.getItem(KAKA);
    if (raw === null) {
        alert('Нет данных.');
        return;
    }
    var data = JSON.parse(raw);
    var dates = Object.keys(data).sort(); //берем все даты и сортируем
    if (dates.length === 0) {
        alert('Нет данных.');
        return;
    }
    var stats = {}; //счетчики по студентам
    for (var i = 0; i < students.length; i++) {
        var sid = students[i].id;
        stats[sid] = { plus: 0, no: 0, late: 0 };
    }
    for (var d = 0; d < dates.length; d++) {
        var day = data[dates[d]];
        for (var i = 0; i < students.length; i++) {
            var sid = students[i].id;
            var v = day[sid];
            if (v === '+') {
                stats[sid].plus++;
            } else if (v === 'оп') {
                stats[sid].late++;
            } else {
                stats[sid].no++; //се остальное считаем как прогул
            }
        }
    }
    var first = formatDate(dates[0]); //первая дата в красивом формате
    var last = formatDate(dates[dates.length - 1]); // последняя дата
    var rows = '';
    for (var i = 0; i < students.length; i++) {
        var s = students[i];
        var st = stats[s.id];
        rows += '<tr><td>' + s.id + '</td>';
        rows += '<td>' + s.name + '</td>';
        rows += '<td>' + st.plus + '</td>';
        rows += '<td>' + st.no + '</td>';
        rows += '<td>' + st.late + '</td></tr>';
    }
    var html = '<p>Группа 3419/2, куратор Белкин Д.И.</p>';
    html += '<p>Период: ' + first + ' - ' + last + ', занятий: ' + dates.length + '</p>';
    html += '<table>';
    html += '<tr><th>№</th><th>ФИО</th><th>+</th><th>н</th><th>оп</th></tr>';
    html += rows;
    html += '</table>';
    document.getElementById('reportContent').innerHTML = html;
    document.getElementById('reportBlock').style.display = 'block'; //показываем блок отчета
}

function clearAll() { // очистить все
    var ok = confirm('Удалить все отметки?');
    if (!ok) return;
    localStorage.removeItem(KAKA);
    var sels = document.querySelectorAll('#studentsBody select');
    for (var i = 0; i < sels.length; i++) {
        sels[i].selectedIndex = 0;
    }
    document.getElementById('reportBlock').style.display = 'none';
}

function formatDate(str) { //переводит дату в формат 00.00.0000
    var parts = str.split('-');
    return parts[2] + '.' + parts[1] + '.' + parts[0];
}