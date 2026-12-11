// Tạo dự án Apps Script riêng, chỉ đọc số liệu tiến độ.
const SPREADSHEET_ID = '1U5Qloz6eClNr5W3AtXPA2pLmJjokV75PGC2FHTQ0TNg';
function doGet(e) {
  var cb = String((e && e.parameter && e.parameter.callback)||'');
  var result;
  try { result = {success:true,rows:getProgress_()}; }
  catch(err) { result = {success:false,message:'Không đọc được dữ liệu.'}; }
  var json = JSON.stringify(result);
  if (/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(cb)) return ContentService.createTextOutput(cb+'('+json+');').setMimeType(ContentService.MimeType.JAVASCRIPT);
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}
function getProgress_(){
  var ss=SpreadsheetApp.openById(SPREADSHEET_ID);
  var people=ss.getSheetByName('QUAN_NHAN').getDataRange().getDisplayValues();
  var h=people.shift();
  ['MaQN','DonVi','TrungDoi','TrangThai'].forEach(function(k){if(h.indexOf(k)<0)throw Error('Thiếu cột '+k);});
  var sh=ss.getSheetByName('KET_QUA_DANH_GIA'), seen=new Set();
  if(sh && sh.getLastRow()>1){var a=sh.getDataRange().getDisplayValues(), ah=a.shift(), idx=ah.indexOf('MaQN');if(idx<0)throw Error('Thiếu MaQN');a.forEach(function(r){if(r[idx])seen.add(r[idx]);});}
  var rows=Array.from({length:12},function(_,i){return {company:Math.floor(i/3)+1,platoon:i+1,total:0,done:0};});
  var counted=new Set();
  people.forEach(function(r){
    var id=r[h.indexOf('MaQN')];if(!id||counted.has(id)||r[h.indexOf('TrangThai')].trim()!=='Đang công tác')return;
    var c=r[h.indexOf('DonVi')].match(/Đại đội\s*([1-4])\b/i), p=r[h.indexOf('TrungDoi')].match(/(?:Trung đội\s*)?(\d+)\s*$/i);
    if(!c||!p)return;var n=Number(p[1]);if(n<1||n>12||rows[n-1].company!==Number(c[1]))return;
    counted.add(id);rows[n-1].total++;if(seen.has(id))rows[n-1].done++;
  });return rows;
}
function kiemTraKetNoiVaCauTruc(){Logger.log(JSON.stringify(getProgress_()));}
