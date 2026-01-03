function lastMatch(str, regex, fallback) {
	const match = str.match(regex)
	if (match && match.length > 0) {
		return match.at(-1)
	}

	return fallback
}

function appendCell(row, content) {
	const cell = document.createElement("td")
	cell.appendChild(document.createTextNode(content))
	row.appendChild(cell)
}

function parseRawInput(input) {
	const lines = input
		.replaceAll("\r\n", "\n")
		.replaceAll("\r", "\n")
		.split("\n")
		.map((line) => { return line.trim() } )
		.filter( (line) => { return line.length > 1 }) // drop empty and space-only lines

	if (lines.length < 3) {
		return { error: "Not enough data. Expecting at least three non-empty lines for the header." }
	}
	
	const header = lines.slice(0, 3)
	const content = lines
		.filter((line) => {
			return !header.some((header) => { return header === line}) 
		})

	if (content.length < 1) {
		return { error: "Not enough data. Expecting at least one non-empty, non-header line." }
	}

	const entries = []

	for (let i = 0; i < content.length; i+= 5) {
		const entry = {}
		entry.code = content[i]
		entry.author = content[i + 1]
		entry.name = content[i + 2]

		const data1 = content[i + 3]
		const data2 = content[i + 4]

		entry.copy = lastMatch(data1, /copy:+(\d+)/, "")
		entry.id = lastMatch(data1, /item ID:+(\S+)/, "")
		entry.type = lastMatch(data1, /type:+(\S+)/, "")
		entry.location = lastMatch(data1, /location:(\S+)/, "")
		entry.pickupLibrary = lastMatch(data2, /Pickup library:+"([^"]+)/, "")
		entry.dischargeDate = lastMatch(data2, /Date of discharge:+(\S+)/, "")

		entries.push(entry)
	}

	console.log(entries.length, " entries parsed.")
	return { entries: entries }
}

function renderTable(entries) {
	const contentContainer = document.getElementById("output")
	contentContainer.innerHTML = ""

	const table = document.createElement("table")
	const tbody = document.createElement("tbody")

	entries
		.forEach((entry) => {
			const row = document.createElement("tr")

			appendCell(row, entry.code)
			appendCell(row, entry.author)
			appendCell(row, entry.name)
			appendCell(row, entry.copy)
			appendCell(row, entry.id)
			appendCell(row, entry.type)
			appendCell(row, entry.pickupLibrary)
			appendCell(row, entry.dischargeDate)

			tbody.appendChild(row)
		})
	table.appendChild(tbody)
	
	contentContainer.appendChild(table)
}

function renderError(error) {
	document.getElementById("error").innerText = error ?? ""
}

function exportCsv(entries) {
	const content = "code,author,name,copy,id,type,pickup library,discharge date\n"
	+ entries.map((entry) => {
		return [entry.code, entry.author, entry.name, entry.copy, entry.id, entry.type, entry.pickupLibrary, entry.dischargeDate]
			.map((t) => { return "\"" + t.replaceAll("\"", "\"\"") + "\"" })
			.join(",")
	}).join("\n")

	const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
	const link = document.createElement("a");
	if (link.download !== undefined) {
		var url = URL.createObjectURL(blob);
		link.setAttribute("href", url);
		link.setAttribute("download", "output.csv");
		link.style.visibility = 'hidden';
		document.body.appendChild(link);
		link.click();
		document.body.removeChild(link);
	}
}

let parseResult = {}

document
	.getElementById("parse")
	.addEventListener("click", () => {
		const input = document.getElementById("input").value
		parseResult = parseRawInput(input)

		renderError(parseResult.error)

		if (parseResult.entries) {
			renderTable(parseResult.entries)
		}
	})

document
	.getElementById("export")
	.addEventListener("click", () => {
		const input = document.getElementById("input").value
		parseResult = parseRawInput(input)

		renderError(parseResult.error)

		if (parseResult.entries) {
			renderTable(parseResult.entries)
			exportCsv(parseResult.entries)
		}
	})