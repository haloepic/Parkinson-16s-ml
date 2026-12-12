/**
 * 16S rRNA Microbiota Machine Learning Final Report (PAR1.csv)
 * Real computed metrics, OTU distributions & exported scikit-learn RF trees
 */

(function () {
  'use strict';

  // ---------------------------------------------------------------------------
  // 1. Real PAR1.csv Computed Distributions (N = 148: 74 H, 74 PAR)
  // ---------------------------------------------------------------------------
  // Section 2 Grouped Bar Chart: Top 8 Random Forest predictive OTUs
  const PRED_OTU_LABELS = [
    'denovo30',
    'denovo518',
    'denovo97',
    'denovo39',
    'denovo43',
    'denovo1291',
    'denovo303',
    'denovo12'
  ];

  const PRED_OTU_ABUNDANCE = {
    healthy: [0.1341, 0.0453, 0.2064, 0.3376, 0.3145, 0.0044, 0.0263, 0.8352],
    pd:      [0.7282, 0.0148, 0.1063, 0.3434, 0.2171, 0.0191, 0.1062, 0.6111]
  };

  // Section 2 Core Composition (Stacked 100% & Doughnut Chart): Top 7 Abundant OTUs + Remaining
  const CORE_LABELS = [
    'denovo1',
    'denovo2',
    'denovo3',
    'denovo4',
    'denovo5',
    'denovo6',
    'denovo9',
    'Remaining 10,225 OTUs'
  ];

  const CORE_COLORS = [
    '#0d9488',
    '#0284c7',
    '#14b8a6',
    '#6366f1',
    '#f59e0b',
    '#10b981',
    '#8b5cf6',
    '#cbd5e1'
  ];

  const CORE_ABUNDANCE = {
    healthy: [3.29, 1.56, 1.27, 1.10, 0.87, 1.13, 0.98, 89.80],
    pd:      [2.87, 1.80, 1.67, 1.45, 1.31, 0.78, 0.84, 89.28],
    overall: [3.08, 1.68, 1.47, 1.27, 1.09, 0.96, 0.91, 89.54]
  };

  const PIE_SUMMARIES = {
    healthy:
      '<strong>Healthy Control (n = 74):</strong> Highest mean abundance observed in <code class="font-mono-tech">denovo1</code> (3.29%), <code class="font-mono-tech">denovo2</code> (1.56%), <code class="font-mono-tech">denovo3</code> (1.27%), and <code class="font-mono-tech">denovo6</code> (1.13%), with the remaining 10,225 long-tail OTUs totaling 89.80%.',
    pd:
      '<strong>Parkinson\'s Disease (n = 74):</strong> Relative expansion of <code class="font-mono-tech">denovo2</code> (1.80%), <code class="font-mono-tech">denovo3</code> (1.67%), <code class="font-mono-tech">denovo4</code> (1.45%), and <code class="font-mono-tech">denovo5</code> (1.31%), with declines in <code class="font-mono-tech">denovo1</code> (2.87%) and <code class="font-mono-tech">denovo6</code> (0.78%).',
    overall:
      '<strong>Overall PAR1.csv Cohort (N = 148):</strong> Top 7 abundant OTUs comprise 10.46% of total reads across all 148 samples, illustrating the high sparsity and long-tail structure of 16S rRNA OTU tables.'
  };

  // Section 3 Top 8 Feature Importances (500-tree RF on 1,472 filtered OTUs)
  const FEATURE_IMPORTANCE = [
    { label: 'denovo30', score: 0.0224, direction: 'PAR-Enriched' },
    { label: 'denovo518', score: 0.0161, direction: 'H-Enriched' },
    { label: 'denovo97', score: 0.0146, direction: 'H-Enriched' },
    { label: 'denovo39', score: 0.0090, direction: 'PAR-Enriched' },
    { label: 'denovo43', score: 0.0078, direction: 'H-Enriched' },
    { label: 'denovo1291', score: 0.0076, direction: 'PAR-Enriched' },
    { label: 'denovo303', score: 0.0063, direction: 'PAR-Enriched' },
    { label: 'denovo12', score: 0.0060, direction: 'H-Enriched' }
  ];

  // ---------------------------------------------------------------------------
  // 2. Navigation, Scroll Spy & Bilingual Toggle
  // ---------------------------------------------------------------------------
  function initNavigation() {
    const mobileBtn = document.getElementById('mobileMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');
    const mobileLinks = document.querySelectorAll('.mobile-nav-link');

    if (mobileBtn && mobileMenu) {
      mobileBtn.addEventListener('click', () => {
        const isHidden = mobileMenu.classList.toggle('hidden');
        mobileBtn.setAttribute('aria-expanded', String(!isHidden));
      });

      mobileLinks.forEach((link) => {
        link.addEventListener('click', () => {
          mobileMenu.classList.add('hidden');
          mobileBtn.setAttribute('aria-expanded', 'false');
        });
      });
    }

    const toggleZhBtn = document.getElementById('toggleZhBtn');
    const toggleZhLabel = document.getElementById('toggleZhLabel');
    const toggleZhDot = document.getElementById('toggleZhDot');

    if (toggleZhBtn && toggleZhLabel && toggleZhDot) {
      toggleZhBtn.addEventListener('click', () => {
        const hidden = document.body.classList.toggle('hide-zh');
        toggleZhBtn.setAttribute('aria-pressed', String(!hidden));
        if (hidden) {
          toggleZhLabel.textContent = '中文輔助: OFF';
          toggleZhBtn.classList.remove('bg-teal-50', 'text-teal-800', 'border-teal-200');
          toggleZhBtn.classList.add('bg-slate-100', 'text-slate-600', 'border-slate-200');
          toggleZhDot.classList.remove('bg-teal-600');
          toggleZhDot.classList.add('bg-slate-400');
        } else {
          toggleZhLabel.textContent = '中文輔助: ON';
          toggleZhBtn.classList.add('bg-teal-50', 'text-teal-800', 'border-teal-200');
          toggleZhBtn.classList.remove('bg-slate-100', 'text-slate-600', 'border-slate-200');
          toggleZhDot.classList.add('bg-teal-600');
          toggleZhDot.classList.remove('bg-slate-400');
        }
      });
    }

    const navLinks = document.querySelectorAll('header nav .nav-link');
    const sections = ['section-1', 'section-2', 'section-3', 'section-4', 'section-5']
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if ('IntersectionObserver' in window && sections.length > 0) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const targetHref = '#' + entry.target.id;
              navLinks.forEach((link) => {
                link.classList.toggle('active', link.getAttribute('href') === targetHref);
              });
            }
          });
        },
        { rootMargin: '-30% 0px -55% 0px', threshold: 0.05 }
      );

      sections.forEach((sec) => observer.observe(sec));
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Chart.js Visualizations (Sections 2, 3, 4)
  // ---------------------------------------------------------------------------
  let otuBarChart = null;
  let corePieChart = null;
  let featImpChart = null;
  let predProbChart = null;

  function initCharts() {
    if (typeof Chart === 'undefined') {
      console.error('Chart.js failed to load.');
      return;
    }

    Chart.defaults.font.family = "'Inter', 'Noto Sans TC', system-ui, sans-serif";
    Chart.defaults.color = '#475569';

    buildOtuBarChart('grouped');
    buildCorePieChart('healthy');
    buildFeatureImportanceChart();
    buildPredictionPieChart();
  }

  function buildOtuBarChart(mode) {
    const ctx = document.getElementById('otuComparisonChart');
    const subtitle = document.getElementById('barChartSubtitle');
    if (!ctx) return;

    if (otuBarChart) {
      otuBarChart.destroy();
    }

    if (mode === 'grouped') {
      if (subtitle) {
        subtitle.textContent = "Grouped view: Top 8 Random Forest predictive OTUs comparing Healthy (n=74) vs. Parkinson's (n=74).";
      }
      otuBarChart = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: PRED_OTU_LABELS,
          datasets: [
            {
              label: 'Healthy Control (H, n = 74)',
              data: PRED_OTU_ABUNDANCE.healthy,
              backgroundColor: 'rgba(13, 148, 136, 0.85)',
              borderColor: '#0f766e',
              borderWidth: 1,
              borderRadius: 6
            },
            {
              label: "Parkinson's Disease (PAR, n = 74)",
              data: PRED_OTU_ABUNDANCE.pd,
              backgroundColor: 'rgba(2, 132, 199, 0.85)',
              borderColor: '#0369a1',
              borderWidth: 1,
              borderRadius: 6
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: {
              position: 'top',
              labels: { usePointStyle: true, boxWidth: 8, padding: 16, font: { weight: '600', size: 12 } }
            },
            tooltip: {
              callbacks: {
                label: (item) => `${item.dataset.label}: ${item.parsed.y.toFixed(3)}%`
              }
            }
          },
          scales: {
            x: {
              grid: { display: false },
              ticks: { font: { family: "'JetBrains Mono', monospace", size: 11, weight: '500' } }
            },
            y: {
              beginAtZero: true,
              max: 1.0,
              title: { display: true, text: 'Mean Relative Abundance (%)', font: { size: 11, weight: '600' } },
              grid: { color: '#f1f5f9' },
              ticks: { callback: (val) => val.toFixed(2) + '%' }
            }
          }
        }
      });
    } else {
      if (subtitle) {
        subtitle.textContent = 'Stacked 100% view: Top 7 abundant core OTUs plus Remaining 10,225 OTUs across H vs. PAR cohorts.';
      }
      const stackedDatasets = CORE_LABELS.map((taxon, idx) => ({
        label: taxon,
        data: [CORE_ABUNDANCE.healthy[idx], CORE_ABUNDANCE.pd[idx]],
        backgroundColor: CORE_COLORS[idx],
        borderColor: '#ffffff',
        borderWidth: 1
      }));

      otuBarChart = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: ['Healthy Control (H, n = 74)', "Parkinson's Disease (PAR, n = 74)"],
          datasets: stackedDatasets
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: {
              position: 'bottom',
              labels: { usePointStyle: true, boxWidth: 8, padding: 12, font: { size: 11 } }
            },
            tooltip: {
              callbacks: {
                label: (item) => `${item.dataset.label}: ${item.parsed.y.toFixed(2)}%`
              }
            }
          },
          scales: {
            x: {
              stacked: true,
              grid: { display: false },
              ticks: { font: { size: 12, weight: '600' } }
            },
            y: {
              stacked: true,
              beginAtZero: true,
              max: 100,
              title: { display: true, text: 'Cumulative Relative Abundance (100%)', font: { size: 11, weight: '600' } },
              grid: { color: '#f1f5f9' },
              ticks: { callback: (val) => val + '%' }
            }
          }
        }
      });
    }
  }

  function buildCorePieChart(cohortKey) {
    const ctx = document.getElementById('coreCompositionChart');
    if (!ctx) return;

    const dataArr = CORE_ABUNDANCE[cohortKey] || CORE_ABUNDANCE.healthy;

    if (corePieChart) {
      corePieChart.data.datasets[0].data = dataArr;
      corePieChart.update();
      return;
    }

    corePieChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: CORE_LABELS,
        datasets: [
          {
            data: dataArr,
            backgroundColor: CORE_COLORS,
            borderColor: '#ffffff',
            borderWidth: 2,
            hoverOffset: 8
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '54%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              usePointStyle: true,
              boxWidth: 8,
              padding: 10,
              font: { size: 11 }
            }
          },
          tooltip: {
            callbacks: {
              label: (item) => ` ${item.label}: ${Number(item.parsed).toFixed(2)}%`
            }
          }
        }
      }
    });
  }

  function buildFeatureImportanceChart() {
    const ctx = document.getElementById('featureImportanceChart');
    if (!ctx) return;

    const labels = FEATURE_IMPORTANCE.map((f) => f.label);
    const scores = FEATURE_IMPORTANCE.map((f) => f.score);
    const colors = FEATURE_IMPORTANCE.map((f) =>
      f.direction === 'PAR-Enriched' ? 'rgba(225, 29, 72, 0.85)' : 'rgba(13, 148, 136, 0.88)'
    );

    featImpChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Gini Importance Score',
            data: scores,
            backgroundColor: colors,
            borderRadius: 6,
            barThickness: 22
          }
        ]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (item) => {
                const feat = FEATURE_IMPORTANCE[item.dataIndex];
                return ` Gini Importance: ${item.parsed.x.toFixed(4)} (${feat.direction})`;
              }
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 0.026,
            title: { display: true, text: 'Mean Decrease in Gini Impurity', font: { size: 11, weight: '600' } },
            grid: { color: '#f1f5f9' }
          },
          y: {
            grid: { display: false },
            ticks: {
              font: {
                family: "'JetBrains Mono', monospace",
                size: 11,
                weight: '500'
              }
            }
          }
        }
      }
    });
  }

  function buildPredictionPieChart() {
    const ctx = document.getElementById('predictionProbChart');
    if (!ctx) return;

    predProbChart = new Chart(ctx, {
      type: 'pie',
      data: {
        labels: ['Healthy Control (H %)', "Parkinson's Disease (PAR %)"],
        datasets: [
          {
            data: [81.3, 18.7],
            backgroundColor: ['#0d9488', '#e11d48'],
            borderColor: '#ffffff',
            borderWidth: 3,
            hoverOffset: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              usePointStyle: true,
              boxWidth: 10,
              padding: 16,
              font: { size: 12, weight: '600' }
            }
          },
          tooltip: {
            callbacks: {
              label: (item) => ` ${item.label}: ${Number(item.parsed).toFixed(1)}%`
            }
          }
        }
      }
    });
  }

  function initSection2Controls() {
    const btnGrouped = document.getElementById('barModeGrouped');
    const btnStacked = document.getElementById('barModeStacked');
    const pieSelect = document.getElementById('cohortPieSelect');
    const pieSummaryBox = document.getElementById('pieSummaryBox');

    if (btnGrouped && btnStacked) {
      btnGrouped.addEventListener('click', () => {
        btnGrouped.classList.add('bg-white', 'text-navy-900', 'shadow-xs');
        btnGrouped.classList.remove('text-slate-600');
        btnStacked.classList.remove('bg-white', 'text-navy-900', 'shadow-xs');
        btnStacked.classList.add('text-slate-600');
        buildOtuBarChart('grouped');
      });

      btnStacked.addEventListener('click', () => {
        btnStacked.classList.add('bg-white', 'text-navy-900', 'shadow-xs');
        btnStacked.classList.remove('text-slate-600');
        btnGrouped.classList.remove('bg-white', 'text-navy-900', 'shadow-xs');
        btnGrouped.classList.add('text-slate-600');
        buildOtuBarChart('stacked');
      });
    }

    if (pieSelect) {
      pieSelect.addEventListener('change', (e) => {
        const val = e.target.value;
        buildCorePieChart(val);
        if (pieSummaryBox) {
          pieSummaryBox.innerHTML = PIE_SUMMARIES[val] || PIE_SUMMARIES.healthy;
          pieSummaryBox.className =
            val === 'pd'
              ? 'mt-4 p-3.5 rounded-xl bg-medblue-50/80 border border-medblue-200 text-xs text-slate-700 leading-relaxed'
              : val === 'overall'
              ? 'mt-4 p-3.5 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-700 leading-relaxed'
              : 'mt-4 p-3.5 rounded-xl bg-teal-50/70 border border-teal-200 text-xs text-slate-700 leading-relaxed';
        }
      });
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Section 4: Exported scikit-learn Random Forest (25 Trees on PAR1.csv)
  // ---------------------------------------------------------------------------
  const RF_TREES = [{"f":"denovo518","t":0.0162,"l":{"f":"denovo30","t":0.0804,"l":{"f":"denovo43","t":0.0375,"l":{"f":"denovo30","t":0.0185,"l":{"p":0.6},"r":{"p":0.6}},"r":{"f":"denovo43","t":0.4858,"l":{"p":0.0},"r":{"p":0.5455}}},"r":{"f":"denovo39","t":0.0602,"l":{"p":1.0},"r":{"f":"denovo43","t":0.0229,"l":{"p":1.0},"r":{"p":0.6667}}}},"r":{"f":"denovo30","t":0.7552,"l":{"f":"denovo30","t":0.028,"l":{"f":"denovo43","t":0.0324,"l":{"p":0.1667},"r":{"p":0.0}},"r":{"f":"denovo43","t":0.2313,"l":{"p":0.6364},"r":{"p":0.0}}},"r":{"p":0.75}}},{"f":"denovo1291","t":0.0327,"l":{"f":"denovo97","t":0.1619,"l":{"f":"denovo30","t":0.023,"l":{"f":"denovo43","t":0.0324,"l":{"p":0.3636},"r":{"p":0.0}},"r":{"f":"denovo30","t":0.6002,"l":{"p":0.5667},"r":{"p":1.0}}},"r":{"f":"denovo30","t":0.3863,"l":{"f":"denovo39","t":0.7439,"l":{"p":0.0},"r":{"p":0.2}},"r":{"p":0.5}}},"r":{"f":"denovo518","t":0.0341,"l":{"p":1.0},"r":{"p":0.6667}}},{"f":"denovo43","t":0.1247,"l":{"f":"denovo1291","t":0.0706,"l":{"f":"denovo39","t":0.0754,"l":{"f":"denovo97","t":0.0721,"l":{"p":0.6667},"r":{"p":0.0769}},"r":{"p":0.88}},"r":{"p":1.0}},"r":{"f":"denovo30","t":0.4677,"l":{"f":"denovo97","t":0.0147,"l":{"f":"denovo39","t":0.042,"l":{"p":0.8},"r":{"p":0.2353}},"r":{"f":"denovo97","t":0.1544,"l":{"p":0.1667},"r":{"p":0.0}}},"r":{"p":0.875}}},{"f":"denovo97","t":0.1547,"l":{"f":"denovo30","t":0.0282,"l":{"f":"denovo43","t":0.0503,"l":{"f":"denovo97","t":0.0255,"l":{"p":0.6364},"r":{"p":0.8571}},"r":{"f":"denovo518","t":0.0162,"l":{"p":0.4286},"r":{"p":0.0}}},"r":{"f":"denovo39","t":0.0384,"l":{"f":"denovo43","t":0.2122,"l":{"p":1.0},"r":{"p":0.8571}},"r":{"f":"denovo39","t":0.0907,"l":{"p":0.2222},"r":{"p":0.9444}}}},"r":{"f":"denovo39","t":0.1354,"l":{"f":"denovo39","t":0.0147,"l":{"p":0.2308},"r":{"p":0.0}},"r":{"f":"denovo30","t":0.0193,"l":{"p":0.4},"r":{"f":"denovo30","t":0.358,"l":{"p":0.75},"r":{"p":0.75}}}}},{"f":"denovo30","t":0.3814,"l":{"f":"denovo97","t":0.142,"l":{"f":"denovo30","t":0.0278,"l":{"f":"denovo518","t":0.016,"l":{"p":0.5625},"r":{"p":0.0}},"r":{"f":"denovo39","t":0.0929,"l":{"p":0.4815},"r":{"p":1.0}}},"r":{"p":0.0}},"r":{"f":"denovo43","t":0.031,"l":{"f":"denovo97","t":0.5942,"l":{"p":1.0},"r":{"p":0.5}},"r":{"p":1.0}}},{"f":"denovo518","t":0.0316,"l":{"f":"denovo97","t":0.1619,"l":{"f":"denovo97","t":0.0251,"l":{"f":"denovo43","t":0.6986,"l":{"p":0.6},"r":{"p":1.0}},"r":{"f":"denovo39","t":0.0268,"l":{"p":1.0},"r":{"p":0.8667}}},"r":{"f":"denovo43","t":0.025,"l":{"f":"denovo39","t":0.0963,"l":{"p":0.0},"r":{"p":0.5}},"r":{"p":0.0}}},"r":{"f":"denovo30","t":0.157,"l":{"f":"denovo43","t":0.0324,"l":{"p":0.25},"r":{"p":0.0}},"r":{"f":"denovo97","t":0.0885,"l":{"p":0.8571},"r":{"p":0.0}}}},{"f":"denovo97","t":0.272,"l":{"f":"denovo30","t":0.4321,"l":{"f":"denovo518","t":0.1086,"l":{"f":"denovo1291","t":0.012,"l":{"p":0.4082},"r":{"p":1.0}},"r":{"p":0.0}},"r":{"f":"denovo518","t":0.04,"l":{"p":1.0},"r":{"p":0.6667}}},"r":{"f":"denovo30","t":0.4155,"l":{"f":"denovo30","t":0.1476,"l":{"p":0.0},"r":{"p":0.25}},"r":{"p":0.6667}}},{"f":"denovo30","t":0.4094,"l":{"f":"denovo43","t":0.037,"l":{"f":"denovo39","t":0.0598,"l":{"f":"denovo97","t":0.0675,"l":{"p":0.3684},"r":{"p":0.0833}},"r":{"f":"denovo97","t":0.0443,"l":{"p":0.75},"r":{"p":1.0}}},"r":{"f":"denovo30","t":0.0522,"l":{"f":"denovo39","t":0.0822,"l":{"p":0.0714},"r":{"p":0.5714}},"r":{"f":"denovo518","t":0.0155,"l":{"p":0.1111},"r":{"p":0.0}}}},"r":{"f":"denovo97","t":0.6097,"l":{"f":"denovo39","t":0.0749,"l":{"f":"denovo39","t":0.0425,"l":{"p":1.0},"r":{"p":0.6667}},"r":{"p":1.0}},"r":{"p":0.5}}},{"f":"denovo43","t":0.1247,"l":{"f":"denovo39","t":0.0749,"l":{"f":"denovo518","t":0.0155,"l":{"f":"denovo30","t":0.1643,"l":{"p":0.3077},"r":{"p":0.9167}},"r":{"f":"denovo39","t":0.0134,"l":{"p":0.3636},"r":{"p":0.0}}},"r":{"f":"denovo43","t":0.0229,"l":{"f":"denovo1291","t":0.0706,"l":{"p":0.8077},"r":{"p":1.0}},"r":{"p":1.0}}},"r":{"f":"denovo30","t":0.3358,"l":{"f":"denovo97","t":0.0123,"l":{"f":"denovo43","t":0.2821,"l":{"p":0.6},"r":{"p":0.3333}},"r":{"p":0.0}},"r":{"p":0.6667}}},{"f":"denovo43","t":0.0634,"l":{"f":"denovo39","t":0.0683,"l":{"f":"denovo518","t":0.0889,"l":{"f":"denovo30","t":0.0408,"l":{"p":0.3},"r":{"p":0.8333}},"r":{"p":0.0}},"r":{"f":"denovo30","t":0.0199,"l":{"p":0.6364},"r":{"f":"denovo97","t":0.2012,"l":{"p":1.0},"r":{"p":0.8333}}}},"r":{"f":"denovo39","t":0.6012,"l":{"f":"denovo43","t":0.1007,"l":{"p":0.2308},"r":{"f":"denovo97","t":0.1572,"l":{"p":0.6667},"r":{"p":0.0}}},"r":{"p":0.0}}},{"f":"denovo30","t":0.6425,"l":{"f":"denovo39","t":0.0822,"l":{"f":"denovo97","t":0.1981,"l":{"f":"denovo30","t":0.2476,"l":{"p":0.2105},"r":{"p":0.6}},"r":{"p":0.0}},"r":{"f":"denovo518","t":0.0156,"l":{"f":"denovo97","t":0.1672,"l":{"p":0.7222},"r":{"p":0.125}},"r":{"p":0.7143}}},"r":{"p":1.0}},{"f":"denovo1291","t":0.0128,"l":{"f":"denovo30","t":1.3406,"l":{"f":"denovo518","t":0.0318,"l":{"p":0.4151},"r":{"f":"denovo39","t":0.0937,"l":{"p":0.1111},"r":{"p":0.3333}}},"r":{"p":1.0}},"r":{"f":"denovo43","t":0.1404,"l":{"f":"denovo39","t":0.0433,"l":{"p":1.0},"r":{"p":0.8889}},"r":{"p":0.5}}},{"f":"denovo30","t":0.7118,"l":{"f":"denovo97","t":0.1981,"l":{"f":"denovo39","t":0.0929,"l":{"f":"denovo97","t":0.0123,"l":{"p":0.4194},"r":{"p":0.1667}},"r":{"f":"denovo97","t":0.0223,"l":{"p":0.75},"r":{"p":1.0}}},"r":{"p":0.0}},"r":{"f":"denovo97","t":0.4428,"l":{"p":1.0},"r":{"p":0.75}}},{"f":"denovo97","t":0.0953,"l":{"f":"denovo30","t":0.7118,"l":{"f":"denovo39","t":0.1377,"l":{"f":"denovo518","t":0.0155,"l":{"p":0.6154},"r":{"p":0.2381}},"r":{"f":"denovo39","t":0.5357,"l":{"p":1.0},"r":{"p":0.6667}}},"r":{"p":1.0}},"r":{"f":"denovo97","t":0.6808,"l":{"f":"denovo39","t":0.4117,"l":{"f":"denovo39","t":0.0775,"l":{"p":0.0},"r":{"p":0.25}},"r":{"p":0.6667}},"r":{"p":0.4}}},{"f":"denovo97","t":0.272,"l":{"f":"denovo30","t":0.7118,"l":{"f":"denovo39","t":0.0929,"l":{"f":"denovo43","t":0.2329,"l":{"p":0.5429},"r":{"p":0.1875}},"r":{"f":"denovo43","t":0.647,"l":{"p":0.8421},"r":{"p":0.4}}},"r":{"p":1.0}},"r":{"f":"denovo39","t":0.0184,"l":{"p":0.3333},"r":{"p":0.0}}},{"f":"denovo30","t":0.7118,"l":{"f":"denovo518","t":0.0105,"l":{"f":"denovo97","t":0.1385,"l":{"f":"denovo1291","t":0.012,"l":{"p":0.5588},"r":{"p":1.0}},"r":{"f":"denovo39","t":0.6831,"l":{"p":0.0769},"r":{"p":0.5}}},"r":{"f":"denovo30","t":0.157,"l":{"p":0.0},"r":{"f":"denovo30","t":0.2657,"l":{"p":0.4},"r":{"p":0.1667}}}},"r":{"p":1.0}},{"f":"denovo39","t":0.1506,"l":{"f":"denovo39","t":0.0134,"l":{"f":"denovo1291","t":0.0128,"l":{"f":"denovo518","t":0.016,"l":{"p":0.5625},"r":{"p":0.0}},"r":{"p":1.0}},"r":{"f":"denovo39","t":0.0502,"l":{"p":0.0},"r":{"f":"denovo30","t":0.8435,"l":{"p":0.1818},"r":{"p":1.0}}}},"r":{"f":"denovo30","t":0.028,"l":{"p":0.5714},"r":{"f":"denovo39","t":0.8374,"l":{"p":1.0},"r":{"p":0.8}}}},{"f":"denovo30","t":0.6198,"l":{"f":"denovo43","t":0.0375,"l":{"f":"denovo39","t":0.0683,"l":{"f":"denovo39","t":0.0209,"l":{"p":0.64},"r":{"p":0.0}},"r":{"f":"denovo39","t":0.3557,"l":{"p":1.0},"r":{"p":0.75}}},"r":{"f":"denovo518","t":0.0419,"l":{"f":"denovo39","t":0.5529,"l":{"p":0.5455},"r":{"p":0.0}},"r":{"f":"denovo30","t":0.1974,"l":{"p":0.0},"r":{"p":0.3333}}}},"r":{"p":1.0}},{"f":"denovo39","t":0.0822,"l":{"f":"denovo43","t":0.0375,"l":{"f":"denovo39","t":0.0382,"l":{"f":"denovo30","t":0.2435,"l":{"p":0.5882},"r":{"p":1.0}},"r":{"p":0.125}},"r":{"f":"denovo1291","t":0.0149,"l":{"f":"denovo518","t":0.0444,"l":{"p":0.0},"r":{"p":0.0909}},"r":{"p":0.6667}}},"r":{"f":"denovo39","t":1.161,"l":{"f":"denovo43","t":0.7172,"l":{"f":"denovo97","t":0.1785,"l":{"p":1.0},"r":{"p":0.6923}},"r":{"p":0.1667}},"r":{"p":0.2}}},{"f":"denovo97","t":0.2051,"l":{"f":"denovo30","t":0.3804,"l":{"f":"denovo518","t":0.0854,"l":{"f":"denovo1291","t":0.0128,"l":{"p":0.5208},"r":{"p":1.0}},"r":{"p":0.0}},"r":{"f":"denovo39","t":0.0696,"l":{"f":"denovo39","t":0.0504,"l":{"p":1.0},"r":{"p":0.5}},"r":{"p":1.0}}},"r":{"f":"denovo30","t":0.7366,"l":{"f":"denovo97","t":0.6608,"l":{"p":0.0},"r":{"p":0.2}},"r":{"p":0.5}}},{"f":"denovo518","t":0.0316,"l":{"f":"denovo30","t":0.4321,"l":{"f":"denovo43","t":0.6754,"l":{"f":"denovo1291","t":0.012,"l":{"p":0.4902},"r":{"p":1.0}},"r":{"p":0.3333}},"r":{"p":1.0}},"r":{"f":"denovo518","t":0.0374,"l":{"p":0.0},"r":{"f":"denovo518","t":0.0491,"l":{"p":0.6667},"r":{"f":"denovo30","t":0.2271,"l":{"p":0.0},"r":{"p":0.4}}}}},{"f":"denovo39","t":0.0822,"l":{"f":"denovo1291","t":0.0128,"l":{"f":"denovo43","t":0.1007,"l":{"f":"denovo518","t":0.0162,"l":{"p":0.2353},"r":{"p":0.0}},"r":{"f":"denovo97","t":0.1107,"l":{"p":0.5714},"r":{"p":0.0}}},"r":{"f":"denovo97","t":0.3462,"l":{"p":0.8},"r":{"p":0.3333}}},"r":{"f":"denovo43","t":0.1619,"l":{"f":"denovo30","t":0.019,"l":{"p":0.8571},"r":{"p":1.0}},"r":{"f":"denovo97","t":0.1625,"l":{"p":0.5833},"r":{"p":0.0}}}},{"f":"denovo30","t":0.7344,"l":{"f":"denovo97","t":0.142,"l":{"f":"denovo1291","t":0.012,"l":{"f":"denovo30","t":0.027,"l":{"p":0.2333},"r":{"p":0.6667}},"r":{"p":1.0}},"r":{"f":"denovo43","t":0.025,"l":{"f":"denovo97","t":0.2663,"l":{"p":0.75},"r":{"p":0.0}},"r":{"p":0.0}}},"r":{"f":"denovo97","t":0.4428,"l":{"p":1.0},"r":{"p":0.6667}}},{"f":"denovo30","t":0.6198,"l":{"f":"denovo1291","t":0.012,"l":{"f":"denovo39","t":0.1821,"l":{"f":"denovo97","t":0.0123,"l":{"p":0.3846},"r":{"p":0.0769}},"r":{"f":"denovo30","t":0.019,"l":{"p":0.3077},"r":{"p":0.6}}},"r":{"f":"denovo97","t":0.0955,"l":{"f":"denovo30","t":0.1165,"l":{"p":1.0},"r":{"p":0.5714}},"r":{"p":0.25}}},"r":{"f":"denovo30","t":2.505,"l":{"p":1.0},"r":{"p":0.875}}},{"f":"denovo39","t":0.0864,"l":{"f":"denovo30","t":0.2476,"l":{"f":"denovo97","t":0.0123,"l":{"f":"denovo43","t":0.1031,"l":{"p":0.4},"r":{"p":0.5}},"r":{"f":"denovo518","t":0.0105,"l":{"p":0.25},"r":{"p":0.0}}},"r":{"f":"denovo518","t":0.0332,"l":{"p":1.0},"r":{"p":0.7143}}},"r":{"f":"denovo39","t":0.9201,"l":{"f":"denovo1291","t":0.012,"l":{"f":"denovo97","t":0.173,"l":{"p":1.0},"r":{"p":0.4545}},"r":{"p":1.0}},"r":{"f":"denovo39","t":3.2752,"l":{"p":0.25},"r":{"p":0.25}}}}];

  // Real held-out test samples from PAR1.csv
  const PRESETS = {
    healthy: {
      denovo30: 0.00,
      denovo518: 0.05,
      denovo97: 0.14,
      denovo39: 0.05,
      denovo43: 0.00,
      denovo1291: 0.00,
      meta: 'Real Test Sample #72 (True Label: H)'
    },
    pd: {
      denovo30: 2.97,
      denovo518: 0.00,
      denovo97: 0.00,
      denovo39: 0.56,
      denovo43: 0.00,
      denovo1291: 0.00,
      meta: 'Real Test Sample #134 (True Label: PAR)'
    },
    borderline: {
      denovo30: 0.04,
      denovo518: 0.00,
      denovo97: 0.00,
      denovo39: 0.00,
      denovo43: 0.00,
      denovo1291: 0.00,
      meta: 'Real Test Sample #22 (True Label: H)'
    }
  };

  function evalTree(node, features) {
    if (Object.prototype.hasOwnProperty.call(node, 'p')) {
      return node.p;
    }
    return features[node.f] <= node.t ? evalTree(node.l, features) : evalTree(node.r, features);
  }

  function evaluateRandomForest(features) {
    let probSum = 0;
    let parVotes = 0;
    for (let i = 0; i < RF_TREES.length; i++) {
      const leafProbPar = evalTree(RF_TREES[i], features);
      probSum += leafProbPar;
      if (leafProbPar >= 0.5) parVotes += 1;
    }

    const parProbPct = Number(((probSum / RF_TREES.length) * 100).toFixed(1));
    const healthyProbPct = Number((100 - parProbPct).toFixed(1));

    return {
      parVotes,
      totalTrees: RF_TREES.length,
      parProbPct,
      healthyProbPct
    };
  }

  function buildExplanation(f, parProbPct, activePresetMeta) {
    const drivers = [];
    if (f.denovo30 >= 0.5) drivers.push('elevated <code class="font-mono-tech">denovo30</code> (' + f.denovo30.toFixed(2) + '%)');
    else if (f.denovo30 <= 0.05) drivers.push('minimal <code class="font-mono-tech">denovo30</code> (' + f.denovo30.toFixed(2) + '%)');

    if (f.denovo518 >= 0.03) drivers.push('preserved <code class="font-mono-tech">denovo518</code>');
    if (f.denovo97 >= 0.12) drivers.push('higher <code class="font-mono-tech">denovo97</code>');
    if (f.denovo1291 >= 0.02) drivers.push('detected <code class="font-mono-tech">denovo1291</code>');
    if (f.denovo39 >= 0.30) drivers.push('high <code class="font-mono-tech">denovo39</code>');

    const driverText = drivers.length > 0 ? drivers.slice(0, 3).join(', ') : 'low abundance across the top 6 OTUs';
    const prefix = activePresetMeta ? '<strong>' + activePresetMeta + ':</strong> ' : '';

    if (parProbPct >= 60) {
      return prefix + "Random Forest ensemble classifies this profile as Parkinson's Disease (PAR), driven by " + driverText + '.';
    }
    if (parProbPct <= 40) {
      return prefix + 'Random Forest ensemble classifies this profile as Healthy Control (H), supported by ' + driverText + '.';
    }
    return prefix + 'Tree votes sit near the 50% decision boundary (' + driverText + '); full 1,472-OTU profiling improves separation.';
  }

  function initPredictor() {
    const sliders = {
      denovo30: document.getElementById('sliderDenovo30'),
      denovo518: document.getElementById('sliderDenovo518'),
      denovo97: document.getElementById('sliderDenovo97'),
      denovo39: document.getElementById('sliderDenovo39'),
      denovo43: document.getElementById('sliderDenovo43'),
      denovo1291: document.getElementById('sliderDenovo1291')
    };

    const valueEls = {
      denovo30: document.getElementById('valDenovo30'),
      denovo518: document.getElementById('valDenovo518'),
      denovo97: document.getElementById('valDenovo97'),
      denovo39: document.getElementById('valDenovo39'),
      denovo43: document.getElementById('valDenovo43'),
      denovo1291: document.getElementById('valDenovo1291')
    };

    const selectedSumDisplay = document.getElementById('selectedSumDisplay');
    const remainingTaxaBadge = document.getElementById('remainingTaxaBadge');
    const resultCard = document.getElementById('predictionResultCard');
    const confidenceBadge = document.getElementById('confidenceBadge');
    const predictedLabel = document.getElementById('predictedLabel');
    const predictedSubLabel = document.getElementById('predictedSubLabel');
    const probHealthyText = document.getElementById('probHealthyText');
    const probPDText = document.getElementById('probPDText');
    const treeVoteText = document.getElementById('treeVoteText');
    const predictorExplanation = document.getElementById('predictorExplanation');

    let activePresetMeta = PRESETS.healthy.meta;

    function readFeatures() {
      return {
        denovo30: parseFloat(sliders.denovo30.value),
        denovo518: parseFloat(sliders.denovo518.value),
        denovo97: parseFloat(sliders.denovo97.value),
        denovo39: parseFloat(sliders.denovo39.value),
        denovo43: parseFloat(sliders.denovo43.value),
        denovo1291: parseFloat(sliders.denovo1291.value)
      };
    }

    function updatePredictorUI() {
      const f = readFeatures();

      Object.keys(f).forEach((key) => {
        if (valueEls[key]) {
          valueEls[key].textContent = f[key].toFixed(2) + '%';
        }
      });

      const totalSelected = f.denovo30 + f.denovo518 + f.denovo97 + f.denovo39 + f.denovo43 + f.denovo1291;
      const remaining = 100 - totalSelected;

      if (selectedSumDisplay) {
        selectedSumDisplay.textContent = totalSelected.toFixed(2) + '%';
      }
      if (remainingTaxaBadge) {
        remainingTaxaBadge.textContent = 'Remaining 10,226 OTUs: ' + Math.max(0, remaining).toFixed(2) + '%';
      }

      const res = evaluateRandomForest(f);
      const isPAR = res.parProbPct >= 50;
      const margin = Math.abs(res.parProbPct - 50);

      let confLabel = 'Low / Borderline';
      if (margin >= 25) confLabel = 'High Confidence';
      else if (margin >= 10) confLabel = 'Moderate Confidence';

      if (probHealthyText) probHealthyText.textContent = res.healthyProbPct.toFixed(1) + '%';
      if (probPDText) probPDText.textContent = res.parProbPct.toFixed(1) + '%';

      const majorityVotes = isPAR ? res.parVotes : res.totalTrees - res.parVotes;
      const majorityClass = isPAR ? 'PAR' : 'Healthy (H)';
      if (treeVoteText) {
        treeVoteText.textContent = majorityVotes + ' / ' + res.totalTrees + ' trees \u2192 ' + majorityClass;
      }

      if (confidenceBadge) {
        confidenceBadge.textContent = confLabel;
      }

      if (margin < 10) {
        resultCard.className = 'p-6 rounded-2xl border-2 border-amber-300 bg-amber-50/60 transition-colors';
        confidenceBadge.className = 'px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500 text-white';
        predictedLabel.className = 'mt-3 text-2xl sm:text-3xl font-extrabold text-amber-800';
        predictedLabel.textContent = isPAR ? 'Borderline (Leaning PAR)' : 'Borderline (Leaning H)';
        predictedSubLabel.className = 'zh-note text-sm font-medium text-amber-700 mt-0.5';
        predictedSubLabel.textContent = '預測結果：邊界模糊樣本 (機率接近 50% 決策邊界)';
      } else if (isPAR) {
        resultCard.className = 'p-6 rounded-2xl border-2 border-rose-200 bg-rose-50/50 transition-colors';
        confidenceBadge.className = 'px-2.5 py-1 rounded-full text-xs font-bold bg-rose-600 text-white';
        predictedLabel.className = 'mt-3 text-2xl sm:text-3xl font-extrabold text-rose-700';
        predictedLabel.textContent = "Parkinson's Disease (PAR)";
        predictedSubLabel.className = 'zh-note text-sm font-medium text-rose-700 mt-0.5';
        predictedSubLabel.textContent = '預測結果：高度疑似帕金森氏症 (PAR 菌相特徵)';
      } else {
        resultCard.className = 'p-6 rounded-2xl border-2 border-teal-200 bg-teal-50/50 transition-colors';
        confidenceBadge.className = 'px-2.5 py-1 rounded-full text-xs font-bold bg-teal-600 text-white';
        predictedLabel.className = 'mt-3 text-2xl sm:text-3xl font-extrabold text-teal-800';
        predictedLabel.textContent = 'Healthy Control (H)';
        predictedSubLabel.className = 'zh-note text-sm font-medium text-teal-700 mt-0.5';
        predictedSubLabel.textContent = '預測結果：健康對照組 (低帕金森氏症風險菌相)';
      }

      if (predictorExplanation) {
        predictorExplanation.innerHTML = buildExplanation(f, res.parProbPct, activePresetMeta);
      }

      if (predProbChart) {
        predProbChart.data.datasets[0].data = [res.healthyProbPct, res.parProbPct];
        predProbChart.update();
      }
    }

    function applyPreset(presetKey) {
      const p = PRESETS[presetKey];
      if (!p) return;
      activePresetMeta = p.meta;
      Object.keys(sliders).forEach((key) => {
        if (sliders[key]) {
          sliders[key].value = p[key];
        }
      });
      updatePredictorUI();
    }

    Object.values(sliders).forEach((slider) => {
      if (slider) {
        slider.addEventListener('input', () => {
          activePresetMeta = null;
          updatePredictorUI();
        });
      }
    });

    const btnHealthy = document.getElementById('presetHealthy');
    const btnPD = document.getElementById('presetPD');
    const btnBorderline = document.getElementById('presetBorderline');

    if (btnHealthy) btnHealthy.addEventListener('click', () => applyPreset('healthy'));
    if (btnPD) btnPD.addEventListener('click', () => applyPreset('pd'));
    if (btnBorderline) btnBorderline.addEventListener('click', () => applyPreset('borderline'));

    applyPreset('healthy');
  }

  // ---------------------------------------------------------------------------
  // 5. Boot
  // ---------------------------------------------------------------------------
  document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initCharts();
    initSection2Controls();
    initPredictor();
  });
})();
