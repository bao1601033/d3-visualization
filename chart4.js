d3.csv("data/data.csv").then(function(data) {
  data.forEach(d => {
    d["Thành tiền"] = +d["Thành tiền"];
    d.date = new Date(d["Thời gian tạo đơn"]);
    d.dayOfMonth = d.date.getDate();
  });

  let salesByDayOfMonth = d3.rollup(
    data,
    v => d3.mean(v, d => d["Thành tiền"]),
    d => d.dayOfMonth
  );

  let dataset = Array.from(salesByDayOfMonth, ([day, sales]) => ({day, sales}));
  dataset.sort((a, b) => a.day - b.day);

  const margin = {top: 60, right: 20, bottom: 40, left: 60};
  const width = 900 - margin.left - margin.right;
  const height = 400 - margin.top - margin.bottom;

  const svg = d3.select("#chart4")
    .append("svg")
    .attr("width", width + margin.left + margin.right)
    .attr("height", height + margin.top + margin.bottom)
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  svg.append("text")
    .attr("class", "chart-title")
    .attr("x", width / 2)
    .attr("y", -20)
    .text("Doanh số TB theo Ngày trong tháng");

  const x = d3.scaleBand()
    .domain(dataset.map(d => d.day))
    .range([0, width])
    .padding(0.1);

  const y = d3.scaleLinear()
    .domain([0, d3.max(dataset, d => d.sales)])
    .nice()
    .range([height, 0]);

  svg.append("g").attr("transform", `translate(0,${height})`).call(d3.axisBottom(x));
  svg.append("g").call(d3.axisLeft(y));

  svg.selectAll(".bar")
    .data(dataset)
    .enter()
    .append("rect")
    .attr("class", "bar")
    .attr("x", d => x(d.day))
    .attr("y", d => y(d.sales))
    .attr("width", x.bandwidth())
    .attr("height", d => height - y(d.sales));
});
