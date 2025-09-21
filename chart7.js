d3.csv("data/data.csv").then(function(data) {
  // Parse ngày để lấy tháng
  data.forEach(d => {
    d["Thời gian tạo đơn"] = new Date(d["Thời gian tạo đơn"]);
    d["Tháng"] = d["Thời gian tạo đơn"].getMonth() + 1; // 1-12
  });

  // Gom theo (Tháng, Nhóm hàng) → số lượng
  let countByMonthGroup = d3.rollup(
    data,
    v => v.length,
    d => d["Tháng"],
    d => d["Tên nhóm hàng"]
  );

  // Tổng số bán theo tháng (để chia xác suất)
  let totalByMonth = d3.rollup(
    data,
    v => v.length,
    d => d["Tháng"]
  );

  // Chuyển thành mảng dataset
  let groups = new Set(data.map(d => d["Tên nhóm hàng"]));
  let dataset = Array.from(groups, group => ({
    group,
    values: Array.from({length: 12}, (_, i) => {
      let month = i + 1;
      let count = countByMonthGroup.get(month)?.get(group) || 0;
      let total = totalByMonth.get(month) || 1;
      return {month, prob: count / total};
    })
  }));

  // Kích thước chart
  const margin = {top: 60, right: 120, bottom: 40, left: 60};
  const width = 800 - margin.left - margin.right;
  const height = 400 - margin.top - margin.bottom;

  // SVG
  const svg = d3.select("#chart7")
    .append("svg")
    .attr("width", width + margin.left + margin.right)
    .attr("height", height + margin.top + margin.bottom)
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  // Title
  svg.append("text")
    .attr("x", width / 2)
    .attr("y", -20)
    .attr("class", "chart-title")
    .text("Xác suất bán hàng của Nhóm hàng theo Tháng");

  // Scales
  const x = d3.scaleLinear()
    .domain([1, 12])
    .range([0, width]);

  const y = d3.scaleLinear()
    .domain([0, 1]) // luôn từ 0 → 100%
    .nice()
    .range([height, 0]);

  const color = d3.scaleOrdinal(d3.schemeCategory10)
    .domain(Array.from(groups));

  // Trục
  svg.append("g")
    .attr("transform", `translate(0,${height})`)
    .call(d3.axisBottom(x).ticks(12).tickFormat(d3.format("d"))); // tháng 1-12

  svg.append("g")
    .call(d3.axisLeft(y).tickFormat(d3.format(".0%"))); // hiển thị %

  // Line generator
  const line = d3.line()
    .x(d => x(d.month))
    .y(d => y(d.prob));

  // Vẽ từng line
  dataset.forEach(groupData => {
    svg.append("path")
      .datum(groupData.values)
      .attr("fill", "none")
      .attr("stroke", color(groupData.group))
      .attr("stroke-width", 2)
      .attr("d", line);

    // Thêm điểm tròn
    svg.selectAll(`.dot-${groupData.group}`)
      .data(groupData.values)
      .enter()
      .append("circle")
      .attr("cx", d => x(d.month))
      .attr("cy", d => y(d.prob))
      .attr("r", 3)
      .attr("fill", color(groupData.group));
  });

  // Legend
  const legend = svg.selectAll(".legend")
    .data(Array.from(groups))
    .enter()
    .append("g")
    .attr("class", "legend")
    .attr("transform", (d, i) => `translate(${width + 20},${i * 20})`);

  legend.append("rect")
    .attr("width", 12)
    .attr("height", 12)
    .attr("fill", d => color(d));

  legend.append("text")
    .attr("x", 20)
    .attr("y", 10)
    .text(d => d)
    .style("font-size", "12px");
});
