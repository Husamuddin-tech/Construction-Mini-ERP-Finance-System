const db = require('../config/db');

// ============================================
// AI INSIGHTS - Risk Calculation
// ============================================

// Calculate project risk score
exports.calculateProjectRisk = async (req, res) => {
  try {
    const { projectId } = req.params;

    // Get project data
    const projectResult = await db.query(
      `SELECT p.*, 
              COALESCE(
                (SELECT SUM(total_amount - paid_amount) 
                 FROM invoices 
                 WHERE project_id = p.id AND status IN ('Overdue', 'Sent', 'Partial') AND type = 'Receivable'),
                0
              ) as outstanding_receivables,
              COALESCE(
                (SELECT COUNT(*) 
                 FROM invoices 
                 WHERE project_id = p.id AND status = 'Overdue'),
                0
              ) as overdue_invoices
       FROM projects p
       WHERE p.id = $1`,
      [projectId]
    );

    if (projectResult.rows.length === 0) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const project = projectResult.rows[0];

    // Calculate risk factors
    let riskScore = 0;
    const factors = [];

    // Factor 1: Budget Usage vs Progress (Weight: 40%)
    const budgetUsedPercent = (parseFloat(project.spent) / parseFloat(project.budget)) * 100;
    const budgetProgressDiff = budgetUsedPercent - project.progress_percent;

    if (budgetProgressDiff > 30) {
      const impact = 40;
      riskScore += impact;
      factors.push({ factor: 'Severe Budget Overrun', impact, details: `Spent ${budgetUsedPercent.toFixed(1)}% but only ${project.progress_percent}% complete` });
    } else if (budgetProgressDiff > 20) {
      const impact = 30;
      riskScore += impact;
      factors.push({ factor: 'Budget Overrun', impact, details: `Spending ahead of progress by ${budgetProgressDiff.toFixed(1)}%` });
    } else if (budgetProgressDiff > 10) {
      const impact = 15;
      riskScore += impact;
      factors.push({ factor: 'Budget Concern', impact, details: `Minor budget overrun detected` });
    }

    // Factor 2: Overdue Invoices (Weight: 25%)
    const overdueCount = parseInt(project.overdue_invoices);
    if (overdueCount >= 3) {
      const impact = 25;
      riskScore += impact;
      factors.push({ factor: 'Multiple Overdue Invoices', impact, details: `${overdueCount} overdue invoices` });
    } else if (overdueCount > 0) {
      const impact = 15;
      riskScore += impact;
      factors.push({ factor: 'Delayed Payments', impact, details: `${overdueCount} overdue invoice(s)` });
    }

    // Factor 3: Schedule Status (Weight: 20%)
    if (project.end_date) {
      const endDate = new Date(project.end_date);
      const today = new Date();
      const totalDays = Math.ceil((endDate - new Date(project.start_date)) / (1000 * 60 * 60 * 24));
      const elapsedDays = Math.ceil((today - new Date(project.start_date)) / (1000 * 60 * 60 * 24));
      const expectedProgress = (elapsedDays / totalDays) * 100;
      const scheduleVariance = expectedProgress - project.progress_percent;

      if (scheduleVariance > 20 && project.progress_percent < 100) {
        const impact = 20;
        riskScore += impact;
        factors.push({ factor: 'Schedule Delay', impact, details: `Behind schedule by ${scheduleVariance.toFixed(1)}%` });
      } else if (scheduleVariance > 10 && project.progress_percent < 100) {
        const impact = 10;
        riskScore += impact;
        factors.push({ factor: 'Minor Schedule Delay', impact, details: `Slightly behind schedule` });
      }
    }

    // Factor 4: Outstanding Receivables (Weight: 15%)
    const outstandingPercent = (parseFloat(project.outstanding_receivables) / parseFloat(project.budget)) * 100;
    if (outstandingPercent > 30) {
      const impact = 15;
      riskScore += impact;
      factors.push({ factor: 'High Outstanding Receivables', impact, details: `${outstandingPercent.toFixed(1)}% of budget uncollected` });
    } else if (outstandingPercent > 15) {
      const impact = 8;
      riskScore += impact;
      factors.push({ factor: 'Outstanding Receivables', impact, details: `Pending collections: $${parseFloat(project.outstanding_receivables).toLocaleString()}` });
    }

    // Determine risk level
    let riskLevel;
    if (riskScore >= 70) {
      riskLevel = 'Critical';
    } else if (riskScore >= 50) {
      riskLevel = 'High';
    } else if (riskScore >= 25) {
      riskLevel = 'Medium';
    } else {
      riskLevel = 'Low';
    }

    // Save risk log
    await db.query(
      `INSERT INTO risk_logs (project_id, risk_score, risk_level, factors)
       VALUES ($1, $2, $3, $4)`,
      [projectId, riskScore, riskLevel, JSON.stringify(factors)]
    );

    res.json({
      project_id: parseInt(projectId),
      project_name: project.name,
      risk_score: riskScore,
      risk_level: riskLevel,
      factors,
      metrics: {
        budget: parseFloat(project.budget),
        spent: parseFloat(project.spent),
        budgetUsedPercent: budgetUsedPercent.toFixed(2),
        progressPercent: project.progress_percent,
        overdueInvoices: overdueCount,
        outstandingReceivables: parseFloat(project.outstanding_receivables)
      },
      recommendations: generateRecommendations(riskLevel, factors)
    });
  } catch (error) {
    console.error('Calculate risk error:', error);
    res.status(500).json({ message: 'Error calculating risk', error: error.message });
  }
};

// Helper function to generate recommendations
function generateRecommendations(riskLevel, factors) {
  const recommendations = [];

  factors.forEach(f => {
    if (f.factor.includes('Budget')) {
      recommendations.push('Review and optimize project expenses');
      recommendations.push('Consider renegotiating vendor contracts');
    }
    if (f.factor.includes('Invoice') || f.factor.includes('Payment')) {
      recommendations.push('Follow up on overdue payments immediately');
      recommendations.push('Review customer credit terms');
    }
    if (f.factor.includes('Schedule')) {
      recommendations.push('Assess resource allocation and timeline');
      recommendations.push('Consider scope adjustment or additional resources');
    }
    if (f.factor.includes('Receivables')) {
      recommendations.push('Implement stricter payment collection procedures');
    }
  });

  if (riskLevel === 'Critical') {
    recommendations.unshift('Immediate management review required');
  }

  return [...new Set(recommendations)]; // Remove duplicates
}

// Get all projects risk assessment
exports.getAllProjectsRisk = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT DISTINCT ON (p.id)
        p.id,
        p.name,
        p.status,
        p.budget,
        p.spent,
        p.progress_percent,
        rl.risk_score,
        rl.risk_level,
        rl.calculated_at
       FROM projects p
       LEFT JOIN risk_logs rl ON p.id = rl.project_id
       WHERE p.status = 'Active'
       ORDER BY p.id, rl.calculated_at DESC`
    );

    // Calculate risk for projects without recent risk assessment
    const projectsWithRisk = await Promise.all(
      result.rows.map(async (project) => {
        if (!project.risk_score) {
          // Calculate simple risk score
          const budgetUsedPercent = (parseFloat(project.spent) / parseFloat(project.budget)) * 100;
          const budgetProgressDiff = budgetUsedPercent - project.progress_percent;
          
          let riskScore = 0;
          if (budgetProgressDiff > 20) riskScore += 40;
          else if (budgetProgressDiff > 10) riskScore += 20;

          let riskLevel = 'Low';
          if (riskScore >= 50) riskLevel = 'High';
          else if (riskScore >= 25) riskLevel = 'Medium';

          return { ...project, risk_score: riskScore, risk_level: riskLevel };
        }
        return project;
      })
    );

    res.json(projectsWithRisk);
  } catch (error) {
    console.error('Get all risks error:', error);
    res.status(500).json({ message: 'Error fetching risk assessments', error: error.message });
  }
};

// ============================================
// AI INSIGHTS - Cash Flow Forecast
// ============================================

exports.getCashFlowForecast = async (req, res) => {
  try {
    // Get last 6 months cash flow data
    const historicalResult = await db.query(
      `SELECT 
        DATE_TRUNC('month', payment_date) as month,
        SUM(CASE WHEN i.type = 'Receivable' THEN p.amount ELSE 0 END) as inflow,
        SUM(CASE WHEN i.type = 'Payable' THEN p.amount ELSE 0 END) as outflow
       FROM payments p
       JOIN invoices i ON p.invoice_id = i.id
       WHERE p.payment_date >= DATE_TRUNC('month', CURRENT_DATE) - INTERVAL '6 months'
       GROUP BY DATE_TRUNC('month', payment_date)
       ORDER BY month`
    );

    // Get pending receivables
    const pendingReceivablesResult = await db.query(
      `SELECT 
        COALESCE(SUM(total_amount - paid_amount), 0) as amount,
        COUNT(*) as count
       FROM invoices 
       WHERE type = 'Receivable' AND status IN ('Sent', 'Partial', 'Overdue')`
    );

    // Get pending payables
    const pendingPayablesResult = await db.query(
      `SELECT 
        COALESCE(SUM(total_amount - paid_amount), 0) as amount,
        COUNT(*) as count
       FROM invoices 
       WHERE type = 'Payable' AND status IN ('Sent', 'Partial', 'Overdue')`
    );

    // Calculate forecast using simple moving average
    const historical = historicalResult.rows;
    let avgInflow = 0;
    let avgOutflow = 0;

    if (historical.length > 0) {
      avgInflow = historical.reduce((sum, h) => sum + parseFloat(h.inflow || 0), 0) / historical.length;
      avgOutflow = historical.reduce((sum, h) => sum + parseFloat(h.outflow || 0), 0) / historical.length;
    }

    // Calculate trend (simple linear regression)
    let inflowTrend = 'stable';
    let outflowTrend = 'stable';

    if (historical.length >= 3) {
      const recentInflow = parseFloat(historical[historical.length - 1]?.inflow || 0);
      const olderInflow = parseFloat(historical[0]?.inflow || 0);
      if (recentInflow > olderInflow * 1.1) inflowTrend = 'increasing';
      else if (recentInflow < olderInflow * 0.9) inflowTrend = 'decreasing';

      const recentOutflow = parseFloat(historical[historical.length - 1]?.outflow || 0);
      const olderOutflow = parseFloat(historical[0]?.outflow || 0);
      if (recentOutflow > olderOutflow * 1.1) outflowTrend = 'increasing';
      else if (recentOutflow < olderOutflow * 0.9) outflowTrend = 'decreasing';
    }

    // Project next 3 months
    const forecast = [];
    for (let i = 1; i <= 3; i++) {
      const month = new Date();
      month.setMonth(month.getMonth() + i);
      
      // Adjust based on trend
      let projectedInflow = avgInflow;
      let projectedOutflow = avgOutflow;

      if (inflowTrend === 'increasing') projectedInflow *= (1 + 0.05 * i);
      else if (inflowTrend === 'decreasing') projectedInflow *= (1 - 0.05 * i);

      if (outflowTrend === 'increasing') projectedOutflow *= (1 + 0.05 * i);
      else if (outflowTrend === 'decreasing') projectedOutflow *= (1 - 0.05 * i);

      forecast.push({
        month: month.toISOString().substring(0, 7),
        projectedInflow: Math.round(projectedInflow),
        projectedOutflow: Math.round(projectedOutflow),
        projectedNetFlow: Math.round(projectedInflow - projectedOutflow)
      });
    }

    // Calculate confidence based on data availability
    const confidence = Math.min(90, 50 + historical.length * 10);

    res.json({
      historical: historical.map(h => ({
        month: h.month,
        inflow: parseFloat(h.inflow || 0),
        outflow: parseFloat(h.outflow || 0),
        netFlow: parseFloat(h.inflow || 0) - parseFloat(h.outflow || 0)
      })),
      forecast,
      trends: {
        inflow: inflowTrend,
        outflow: outflowTrend
      },
      pending: {
        receivables: {
          amount: parseFloat(pendingReceivablesResult.rows[0].amount),
          count: parseInt(pendingReceivablesResult.rows[0].count)
        },
        payables: {
          amount: parseFloat(pendingPayablesResult.rows[0].amount),
          count: parseInt(pendingPayablesResult.rows[0].count)
        }
      },
      averages: {
        monthlyInflow: Math.round(avgInflow),
        monthlyOutflow: Math.round(avgOutflow),
        monthlyNetFlow: Math.round(avgInflow - avgOutflow)
      },
      confidence
    });
  } catch (error) {
    console.error('Cash flow forecast error:', error);
    res.status(500).json({ message: 'Error generating forecast', error: error.message });
  }
};

// ============================================
// AI INSIGHTS - Project Health
// ============================================

exports.getProjectHealth = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT 
        p.id,
        p.name,
        p.status,
        p.budget,
        p.spent,
        p.progress_percent,
        p.start_date,
        p.end_date,
        (SELECT COUNT(*) FROM invoices WHERE project_id = p.id AND status = 'Overdue') as overdue_invoices,
        (SELECT COALESCE(SUM(total_amount - paid_amount), 0) FROM invoices WHERE project_id = p.id AND type = 'Receivable' AND status != 'Paid') as outstanding_ar
       FROM projects p
       WHERE p.status = 'Active'`
    );

    const projects = result.rows.map(project => {
      // Calculate health metrics
      const budgetUsedPercent = (parseFloat(project.spent) / parseFloat(project.budget)) * 100;
      
      // Calculate schedule health
      let scheduleHealth = 100;
      if (project.end_date && project.start_date) {
        const totalDays = (new Date(project.end_date) - new Date(project.start_date)) / (1000 * 60 * 60 * 24);
        const elapsedDays = (new Date() - new Date(project.start_date)) / (1000 * 60 * 60 * 24);
        const expectedProgress = Math.min(100, (elapsedDays / totalDays) * 100);
        scheduleHealth = Math.max(0, 100 - Math.abs(expectedProgress - project.progress_percent));
      }

      // Calculate budget health
      const budgetHealth = Math.max(0, 100 - Math.max(0, budgetUsedPercent - project.progress_percent));

      // Calculate financial health
      const financialHealth = parseInt(project.overdue_invoices) > 0 ? 70 : 100;

      // Overall health score
      const overallHealth = Math.round((scheduleHealth * 0.35) + (budgetHealth * 0.40) + (financialHealth * 0.25));

      // Determine status
      let healthStatus;
      if (overallHealth >= 80) healthStatus = 'Healthy';
      else if (overallHealth >= 60) healthStatus = 'At Risk';
      else if (overallHealth >= 40) healthStatus = 'Needs Attention';
      else healthStatus = 'Critical';

      // Generate issues
      const issues = [];
      if (budgetUsedPercent > project.progress_percent + 15) {
        issues.push('Budget overrun detected');
      }
      if (scheduleHealth < 70) {
        issues.push('Behind schedule');
      }
      if (parseInt(project.overdue_invoices) > 0) {
        issues.push(`${project.overdue_invoices} overdue invoice(s)`);
      }

      return {
        id: project.id,
        name: project.name,
        status: project.status,
        metrics: {
          budget: parseFloat(project.budget),
          spent: parseFloat(project.spent),
          budgetUsedPercent: Math.round(budgetUsedPercent),
          progressPercent: project.progress_percent,
          overdueInvoices: parseInt(project.overdue_invoices),
          outstandingAR: parseFloat(project.outstanding_ar)
        },
        health: {
          overall: overallHealth,
          schedule: Math.round(scheduleHealth),
          budget: Math.round(budgetHealth),
          financial: financialHealth,
          status: healthStatus
        },
        issues,
        startDate: project.start_date,
        endDate: project.end_date
      };
    });

    // Sort by health (worst first)
    projects.sort((a, b) => a.health.overall - b.health.overall);

    res.json({
      projects,
      summary: {
        total: projects.length,
        healthy: projects.filter(p => p.health.status === 'Healthy').length,
        atRisk: projects.filter(p => p.health.status === 'At Risk').length,
        needsAttention: projects.filter(p => p.health.status === 'Needs Attention').length,
        critical: projects.filter(p => p.health.status === 'Critical').length
      }
    });
  } catch (error) {
    console.error('Project health error:', error);
    res.status(500).json({ message: 'Error calculating project health', error: error.message });
  }
};

// ============================================
// AI INSIGHTS - Budget Tracking
// ============================================

exports.getBudgetInsights = async (req, res) => {
  try {
    // Get overall budget status
    const overallResult = await db.query(
      `SELECT 
        SUM(budget) as total_budget,
        SUM(spent) as total_spent,
        AVG(progress_percent) as avg_progress
       FROM projects 
       WHERE status = 'Active'`
    );

    // Get budget variance by project
    const varianceResult = await db.query(
      `SELECT 
        id,
        name,
        budget,
        spent,
        progress_percent,
        (spent / NULLIF(budget, 0) * 100) as spent_percent,
        CASE 
          WHEN (spent / NULLIF(budget, 0) * 100) > progress_percent + 20 THEN 'Over Budget'
          WHEN (spent / NULLIF(budget, 0) * 100) > progress_percent + 10 THEN 'At Risk'
          ELSE 'On Track'
        END as budget_status
       FROM projects
       WHERE status = 'Active'
       ORDER BY (spent / NULLIF(budget, 0) * 100 - progress_percent) DESC`
    );

    // Get spending trends by month
    const trendResult = await db.query(
      `SELECT 
        DATE_TRUNC('month', created_at) as month,
        SUM(total_amount) as total_spending
       FROM invoices
       WHERE type = 'Payable' AND created_at >= CURRENT_DATE - INTERVAL '6 months'
       GROUP BY DATE_TRUNC('month', created_at)
       ORDER BY month`
    );

    const overall = overallResult.rows[0];
    const totalBudget = parseFloat(overall.total_budget || 0);
    const totalSpent = parseFloat(overall.total_spent || 0);
    const avgProgress = parseFloat(overall.avg_progress || 0);

    res.json({
      overall: {
        totalBudget,
        totalSpent,
        remaining: totalBudget - totalSpent,
        spentPercent: totalBudget > 0 ? ((totalSpent / totalBudget) * 100).toFixed(2) : 0,
        avgProgress: avgProgress.toFixed(2),
        status: totalSpent / totalBudget > avgProgress / 100 + 0.1 ? 'Over Budget' : 'On Track'
      },
      projects: varianceResult.rows.map(p => ({
        ...p,
        budget: parseFloat(p.budget),
        spent: parseFloat(p.spent),
        spent_percent: parseFloat(p.spent_percent || 0).toFixed(2),
        variance: parseFloat(p.spent_percent || 0) - p.progress_percent
      })),
      spendingTrend: trendResult.rows.map(t => ({
        month: t.month,
        amount: parseFloat(t.total_spending)
      }))
    });
  } catch (error) {
    console.error('Budget insights error:', error);
    res.status(500).json({ message: 'Error generating budget insights', error: error.message });
  }
};
