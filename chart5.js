d3.csv("data/data.csv").then(function(data) {
  // Chuyển Thành tiền về số và parse Thời gian
  data.forEach(d => {
    d["Thành tiền"] = +d["Thành tiền"];
    d["Thời gian tạo đơn"] = new Date(d["Thời gian tạo đơn"]);
  });

  // Gom theo giờ
  let salesByHour = d3.rollup(
    data,
    v => d3.mean(v, d => d["Thành tiền"]),  // tính trung bình
    d => d["Thời gian tạo đơn"].getHours()
  );

  // Chuyển thành array và sort
  let dataset = Array.from(salesByHour, ([hour, avgSales]) => ({
    hour,
    label: `${String(hour).padStart(2,"0")}:00 - ${String(hour).padStart(2,"0")}:59`,
    avgSales
  })).sort((a,b) => a.hour - b.hour);

  // Kích thước chart
  const margin = {top: 60, right: 20, bottom: 80, left: 80};
  const width = 800 - margin.left - margin.right;
  const height = 400 - margin.top - margin.bottom;

  // Tạo SVG
  const svg = d3.select("#chart5")
    .append("svg")
    .attr("width", width + margin.left + margin.right)
    .attr("height", height + margin.top + margin.bottom)
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  // Title
  svg.append("text")
    .attr("x", width/2)
    .attr("y", -20)
    .attr("class", "chart-title")
    .text("Doanh số bán hàng trung bình theo Khung giờ");

  // Scale
  const x = d3.scaleBand()
    .domain(dataset.map(d => d.label))
    .range([0, width])
    .padding(0.2);

  const y = d3.scaleLinear()
    .domain([0, d3.max(dataset, d => d.avgSales)])
    .nice()
    .range([height, 0]);

  // Trục
  svg.append("g")
    .attr("transform", `translate(0,${height})`)
    .call(d3.axisBottom(x))
    .selectAll("text")
    .attr("transform", "rotate(-45)")
    .style("text-anchor", "end");

  svg.append("g")
    .call(d3.axisLeft(y).ticks(5).tickFormat(d3.format(",.0f")));

  // Vẽ bar
  svg.selectAll(".bar")
    .data(dataset)
    .enter()
    .append("rect")
    .attr("class", "bar")
    .attr("x", d => x(d.label))
    .attr("y", d => y(d.avgSales))
    .attr("width", x.bandwidth())
    .attr("height", d => height - y(d.avgSales));

  // Label số
  svg.selectAll(".label")
    .data(dataset)
    .enter()
    .append("text")
    .attr("class", "label")
    .attr("x", d => x(d.label) + x.bandwidth()/2)
    .attr("y", d => y(d.avgSales) - 5)
    .attr("text-anchor", "middle")
    .text(d => d3.format(",.0f")(d.avgSales));
});
