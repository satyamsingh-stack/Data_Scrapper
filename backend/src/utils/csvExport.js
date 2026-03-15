const { Parser } = require("json2csv");

function exportCSV(data) {
  const parser = new Parser();
  return parser.parse(data);
}

module.exports = exportCSV;