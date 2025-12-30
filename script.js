let rawData = [];

document.getElementById("excelFile").addEventListener("change", uploadExcel);

function uploadExcel(e) {
  const file = e.target.files[0];
  const reader = new FileReader();

  reader.onload = function (evt) {
    const data = new Uint8Array(evt.target.result);
    const workbook = XLSX.read(data, { type: "array" });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    rawData = XLSX.utils.sheet_to_json(sheet);
    initDropdowns(rawData);
    alert("엑셀 업로드 완료");
  };

  reader.readAsArrayBuffer(file);
}

function initDropdowns(data) {
  fillSelect("branchSelect", [...new Set(data.map(d => d.판매점명))]);
  fillSelect("makerSelect", [...new Set(data.map(d => d.제조사))]);
  fillSelect("modelSelect", [...new Set(data.map(d => d.모델명))]);
  fillSelect("colorSelect", [...new Set(data.map(d => d.색깔))]);
}

function fillSelect(id, items) {
  const select = document.getElementById(id);
  select.innerHTML = '<option value="">전체</option>';
  items.filter(Boolean).forEach(v => {
    const opt = document.createElement("option");
    opt.value = v;
    opt.textContent = v;
    select.appendChild(opt);
  });
}

function search() {
  const branch = branchSelect.value;
  const maker = makerSelect.value;
  const model = modelSelect.value;
  const color = colorSelect.value;
  const date = baseDate.value;

  if (date) dateLabel.innerText = "기준일 : " + date;

  const filtered = rawData.filter(r =>
    (!branch || r.판매점명 === branch) &&
    (!maker || r.제조사 === maker) &&
    (!model || r.모델명 === model) &&
    (!color || r.색깔 === color)
  );

  drawTable(filtered);
  drawSum(filtered);
}

function drawTable(data) {
  tableBody.innerHTML = "";
  data.forEach(r => {
    tableBody.innerHTML += `
      <tr>
        <td>${r.판매점명}</td>
        <td>${r.제조사}</td>
        <td>${r.모델명}</td>
        <td>${r.색깔}</td>
        <td>${r.수량}</td>
      </tr>`;
  });
}

function drawSum(data) {
  const map = {};
  data.forEach(r => {
    map[r.판매점명] = (map[r.판매점명] || 0) + Number(r.수량 || 0);
  });

  sumBody.innerHTML = "";
  Object.keys(map).forEach(k => {
    sumBody.innerHTML += `<tr><td>${k}</td><td>${map[k]}</td></tr>`;
  });
}

function resetAll() {
  tableBody.innerHTML = "";
  sumBody.innerHTML = "";
  dateLabel.innerText = "";
}
