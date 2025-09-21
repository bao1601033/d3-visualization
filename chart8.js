d3.csv("data/data.csv").then(function(data) {
  // Gom số lượt mua theo Nhóm hàng
  let counts = d3.rollup(
    data,
    v => v.length,
    d => d["Tên nhóm hàng"]
  );

  let dataset = Array.from(counts, ([key, value]) => ({group: key, value: value}));

  // Kích thước
  const width = 500, height = 500, margin = 40;
  const radius = Math.min(width, height) / 2 - margin;

  // SVG
  const svg = d3.select("#chart8")
    .append("svg")
    .attr("width", width)
    .attr("height", height)
    .append("g")
    .attr("transform", `translate(${width/2},${height/2})`);

  // Title
  svg.append("text")
    .attr("x", 0)
    .attr("y", -height/2 + 20)
    .attr("text-anchor", "middle")
    .attr("class", "chart-title")
    .text("Phân phối lượt mua hàng");

  // Màu
  const color = d3.scaleOrdinal()
    .domain(dataset.map(d => d.group))
    .range(d3.schemeCategory10);

  // Pie layout
  const pie = d3.pie()
    .value(d => d.value);

  const data_ready = pie(dataset);

  // Arc generator
  const arc = d3.arc()
    .innerRadius(100)  // donut
    .outerRadius(radius);

  // Vẽ pie
  svg.selectAll("path")
    .data(data_ready)
    .enter()
    .append("path")
    .attr("d", arc)
    .attr("fill", d => color(d.data.group))
    .attr("stroke", "white")
    .style("stroke-width", "2px");

  // Label %
  svg.selectAll("text.label")
    .data(data_ready)
    .enter()
    .append("text")
    .attr("class", "label")
    .text(d => d3.format(".0%")(d.data.value / d3.sum(dataset, d => d.value)))
    .attr("transform", d => `translate(${arc.centroid(d)})`)
    .style("text-anchor", "middle")
    .style("font-size", "12px");

  // Legend
  const legend = svg.selectAll(".legend")
    .data(dataset)
    .enter()
    .append("g")
    .attr("class", "legend")
    .attr("transform", (d, i) => `translate(-200,${i * 20 - 100})`);

  legend.append("rect")
    .attr("x", width/2 - 100)
    .attr("width", 12)
    .attr("height", 12)
    .style("fill", d => color(d.group));

  legend.append("text")
    .attr("x", width/2 - 80)
    .attr("y", 10)
    .text(d => d.group)
    .style("font-size", "12px")
    .attr("alignment-baseline", "middle");
});
