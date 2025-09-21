d3.csv("data/data.csv").then(function(data) {
  data.forEach(d => {
    d["Thành tiền"] = +d["Thành tiền"];
  });

  let salesByGroup = d3.rollup(
    data,
    v => d3.sum(v, d => d["Thành tiền"]),
    d => d["Tên nhóm hàng"]
  );

  let dataset = Array.from(salesByGroup, ([group, sales]) => ({group, sales}));
  dataset.sort((a, b) => b.sales - a.sales);

  const margin = {top: 60, right: 20, bottom: 40, left: 200};
  const width = 800 - margin.left - margin.right;
  const height = dataset.length * 40;

  const svg = d3.select("#chart2")
    .append("svg")
    .attr("width", width + margin.left + margin.right)
    .attr("height", height + margin.top + margin.bottom)
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  svg.append("text")
    .attr("class", "chart-title")
    .attr("x", width / 2)
    .attr("y", -20)
    .text("Doanh số bán hàng theo Nhóm hàng");

  const x = d3.scaleLinear()
    .domain([0, d3.max(dataset, d => d.sales)])
    .nice()
    .range([0, width]);

  const y = d3.scaleBand()
    .domain(dataset.map(d => d.group))
    .range([0, height])
    .padding(0.1);

  svg.append("g").call(d3.axisLeft(y));
  svg.append("g")
    .attr("transform", `translate(0,${height})`)
    .call(d3.axisBottom(x).ticks(5).tickFormat(d3.format(",.0f")));

  svg.selectAll(".bar")
    .data(dataset)
    .enter()
    .append("rect")
    .attr("class", "bar")
    .attr("y", d => y(d.group))
    .attr("height", y.bandwidth())
    .attr("x", 0)
    .attr("width", d => x(d.sales));
});
