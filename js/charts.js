function initCharts() {
  // Scaling Chart
  const scalingCtx = document.getElementById('scaling-chart');
  if (scalingCtx) {
    new Chart(scalingCtx, {
      type: 'line',
      data: {
        labels: ['10', '50', '100', '150', '200'],
        datasets: [
          {
            label: 'Classical Ops (O(N²))',
            data: [998, 5505, 11759, 18211, 24662],
            borderColor: '#ef4444',
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            fill: true,
            tension: 0.3,
            pointRadius: 5
          },
          {
            label: 'TAC Steps (O(1))',
            data: [47, 54, 58, 60, 61],
            borderColor: '#22c55e',
            backgroundColor: 'rgba(34, 197, 94, 0.1)',
            fill: true,
            tension: 0.3,
            pointRadius: 5
          }
        ]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { labels: { color: '#94a3b8', font: { size: 12 } } }
        },
        scales: {
          x: { title: { display: true, text: 'Dimension (N)', color: '#94a3b8' }, ticks: { color: '#64748b' }, grid: { color: 'rgba(255,255,255,0.04)' } },
          y: { title: { display: true, text: 'Operations / Steps', color: '#94a3b8' }, ticks: { color: '#64748b' }, grid: { color: 'rgba(255,255,255,0.04)' } }
        }
      }
    });
  }

  // Memory Efficiency Chart
  const memCtx = document.getElementById('memory-chart');
  if (memCtx) {
    new Chart(memCtx, {
      type: 'bar',
      data: {
        labels: ['Classical (2ⁿ)', 'TAC+S5 (O(1))', 'BBP (O(log n))'],
        datasets: [{
          label: 'Memory (log scale)',
          data: [37, 2, 2],
          backgroundColor: ['rgba(239, 68, 68, 0.7)', 'rgba(34, 197, 94, 0.7)', 'rgba(6, 182, 212, 0.7)'],
          borderColor: ['#ef4444', '#22c55e', '#06b6d4'],
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { labels: { color: '#94a3b8' } }
        },
        scales: {
          y: {
            title: { display: true, text: 'log10(Memory in bytes)', color: '#94a3b8' },
            ticks: { color: '#64748b' },
            grid: { color: 'rgba(255,255,255,0.04)' }
          },
          x: { ticks: { color: '#64748b' }, grid: { display: false } }
        }
      }
    });
  }

  // XEB Chart
  const xebCtx = document.getElementById('xeb-chart');
  if (xebCtx) {
    new Chart(xebCtx, {
      type: 'bar',
      data: {
        labels: ['Uniform Weights', 'Peaked Weights'],
        datasets: [{
          label: 'XEB Fidelity',
          data: [0.0, 1.0],
          backgroundColor: ['rgba(239, 68, 68, 0.7)', 'rgba(34, 197, 94, 0.7)'],
          borderColor: ['#ef4444', '#22c55e'],
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { labels: { color: '#94a3b8' } }
        },
        scales: {
          y: { min: -0.1, max: 1.1, ticks: { color: '#64748b' }, grid: { color: 'rgba(255,255,255,0.04)' }, title: { display: true, text: 'XEB Value', color: '#94a3b8' } },
          x: { ticks: { color: '#64748b' }, grid: { display: false } }
        }
      }
    });
  }

  // MER Chart
  const merCtx = document.getElementById('mer-chart');
  if (merCtx) {
    new Chart(merCtx, {
      type: 'line',
      data: {
        labels: ['10²', '10⁴', '10⁶', '10⁸', '10¹⁰', '10¹²', '10¹⁴'],
        datasets: [{
          label: 'MER(n) = n / (2·log₂(n))',
          data: [10, 250, 25000, 4e6, 7.5e8, 1.5e11, 3e13],
          borderColor: '#a855f7',
          backgroundColor: 'rgba(168, 85, 247, 0.1)',
          fill: true,
          tension: 0.3
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { labels: { color: '#94a3b8' } }
        },
        scales: {
          x: { title: { display: true, text: 'n (log scale)', color: '#94a3b8' }, ticks: { color: '#64748b' }, grid: { color: 'rgba(255,255,255,0.04)' } },
          y: {
            type: 'logarithmic',
            title: { display: true, text: 'MER', color: '#94a3b8' },
            ticks: { color: '#64748b' },
            grid: { color: 'rgba(255,255,255,0.04)' }
          }
        }
      }
    });
  }

  // Hilbert Compression Chart
  const hilbertCtx = document.getElementById('hilbert-chart');
  if (hilbertCtx) {
    new Chart(hilbertCtx, {
      type: 'bar',
      data: {
        labels: ['Classical (2ⁿ)', 'Geometric Manifold', 'S5 Crystal', 'TAC+S5'],
        datasets: [{
          label: 'log10(State Memory / bytes)',
          data: [36, 3, 2, 2],
          backgroundColor: ['rgba(239, 68, 68, 0.7)', 'rgba(6, 182, 212, 0.7)', 'rgba(168, 85, 247, 0.7)', 'rgba(34, 197, 94, 0.7)'],
          borderColor: ['#ef4444', '#06b6d4', '#a855f7', '#22c55e'],
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { labels: { color: '#94a3b8' } }
        },
        scales: {
          y: { title: { display: true, text: 'log10(Memory / bytes)', color: '#94a3b8' }, ticks: { color: '#64748b' }, grid: { color: 'rgba(255,255,255,0.04)' } },
          x: { ticks: { color: '#64748b' }, grid: { display: false } }
        }
      }
    });
  }
}
