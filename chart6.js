d3.csv("data/data.csv").then(function(data) {
  // Gom theo Nhóm hàng → đếm số dòng
  let countByGroup = d3.rollup(
    data,
    v => v.length,
    d => d["Tên nhóm hàng"]
  );

  // Tổng số bản ghi
  let total = d3.sum(countByGroup.values());

  // Tính xác suất
  let dataset = Array.from(countByGroup, ([group, count]) => ({
    group,
    prob: count / total
  }));

  // Sắp xếp giảm dần theo xác suất
  dataset.sort((a, b) => b.prob - a.prob);

  // Kích thước chart
  const margin = {top: 60, right: 20, bottom: 40, left: 200};
  const width = 800 - margin.left - margin.right;
  const height = dataset.length * 30;

  // Tạo SVG
  const svg = d3.select("#chart6")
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
    .text("Xác suất bán hàng theo Nhóm hàng");

  // Scale X (0 → 100%)
  const x = d3.scaleLinear()
    .domain([0, 1])   // luôn cố định từ 0% đến 100%
    .range([0, width]);

  const y = d3.scaleBand()
    .domain(dataset.map(d => d.group))
    .range([0, height])
    .padding(0.1);

  // Trục
  svg.append("g")
    .call(d3.axisLeft(y));

  svg.append("g")
    .attr("transform", `translate(0,${height})`)
    .call(d3.axisBottom(x).tickFormat(d3.format(".0%"))); // hiển thị % trên trục

  // Vẽ bar
  svg.selectAll(".bar")
    .data(dataset)
    .enter()
    .append("rect")
    .attr("class", "bar")
    .attr("y", d => y(d.group))
    .attr("height", y.bandwidth())
    .attr("x", 0)
    .attr("width", d => x(d.prob));

  // Label %
  svg.selectAll(".label")
    .data(dataset)
    .enter()
    .append("text")
    .attr("class", "label")
    .attr("x", d => x(d.prob) + 5)
    .attr("y", d => y(d.group) + y.bandwidth()/2)
    .attr("dy", "0.35em")
    .text(d => d3.format(".1%")(d.prob));
});
