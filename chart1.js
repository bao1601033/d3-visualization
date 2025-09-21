d3.csv("data/data.csv").then(function(data) {
  // Chuyển Thành tiền về số
  data.forEach(d => {
    d["Thành tiền"] = +d["Thành tiền"];
  });

  // Gom nhóm doanh số theo Tên mặt hàng
  let salesByItem = d3.rollup(
    data,
    v => d3.sum(v, d => d["Thành tiền"]),
    d => d["Tên mặt hàng"]
  );

  let dataset = Array.from(salesByItem, ([item, sales]) => ({item, sales}));

  // Sắp xếp giảm dần theo doanh số
  dataset.sort((a, b) => b.sales - a.sales);

  // Kích thước chart
  const margin = {top: 60, right: 20, bottom: 40, left: 200};
  const width = 800 - margin.left - margin.right;
  const height = dataset.length * 25;

  // Tạo SVG
  const svg = d3.select("#chart1")
    .append("svg")
    .attr("width", width + margin.left + margin.right)
    .attr("height", height + margin.top + margin.bottom)
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  // Title
  svg.append("text")
    .attr("x", width / 2)
    .attr("y", -20)
    .attr("text-anchor", "middle")
    .style("font-size", "18px")
    .style("font-weight", "bold")
    .text("Doanh số bán hàng theo Mặt hàng");

  // Scale
  const x = d3.scaleLinear()
    .domain([0, d3.max(dataset, d => d.sales)])
    .nice()
    .range([0, width]);

  const y = d3.scaleBand()
    .domain(dataset.map(d => d.item))
    .range([0, height])
    .padding(0.1);

  // Thang màu theo sales
  const color = d3.scaleSequential()
    .domain([0, d3.max(dataset, d => d.sales)])
    .interpolator(d3.interpolateBlues);

  // Trục
  svg.append("g")
    .call(d3.axisLeft(y));

  svg.append("g")
    .attr("transform", `translate(0,${height})`)
    .call(d3.axisBottom(x).ticks(5).tickFormat(d3.format(",.0f")));

  // Vẽ cột với màu theo sales
  svg.selectAll(".bar")
    .data(dataset)
    .enter()
    .append("rect")
    .attr("class", "bar")
    .attr("y", d => y(d.item))
    .attr("height", y.bandwidth())
    .attr("x", 0)
    .attr("width", d => x(d.sales))
    .attr("fill", d => color(d.sales));

  // Thêm label số lên cột
  svg.selectAll(".label")
    .data(dataset)
    .enter()
    .append("text")
    .attr("class", "label")
    .attr("x", d => x(d.sales) + 5)
    .attr("y", d => y(d.item) + y.bandwidth() / 2)
    .attr("dy", "0.35em")
    .text(d => d3.format(",")(d.sales));
});
