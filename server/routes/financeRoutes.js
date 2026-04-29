const express = require('express');
const router = express.Router();
const financeController = require('../controllers/financeController');
const { authenticateToken, authorizeRoles } = require('../middleware/authMiddleware');

// All routes require authentication
router.use(authenticateToken);

// ============================================
// CHART OF ACCOUNTS
// ============================================

router.get('/accounts', financeController.getAccounts);
router.post('/accounts', authorizeRoles('Admin', 'Finance Manager'), financeController.createAccount);
router.put('/accounts/:id', authorizeRoles('Admin', 'Finance Manager'), financeController.updateAccount);
router.delete('/accounts/:id', authorizeRoles('Admin', 'Finance Manager'), financeController.deleteAccount);

// ============================================
// JOURNAL ENTRIES
// ============================================

router.get('/journal-entries', financeController.getJournalEntries);
router.get('/journal-entries/:id', financeController.getJournalEntryById);
router.post('/journal-entries', authorizeRoles('Admin', 'Finance Manager'), financeController.createJournalEntry);
router.put('/journal-entries/:id/approve', authorizeRoles('Admin', 'Finance Manager'), financeController.approveJournalEntry);

// ============================================
// INVOICES
// ============================================

router.get('/invoices', financeController.getInvoices);
router.post('/invoices', financeController.createInvoice);
router.put('/invoices/:id', financeController.updateInvoice);
router.post('/invoices/:id/payment', financeController.recordPayment);
router.get('/invoices/:id/payments', financeController.getInvoicePayments);

// ============================================
// VENDORS & CUSTOMERS
// ============================================

router.get('/vendors', financeController.getVendors);
router.post('/vendors', financeController.createVendor);
router.put('/vendors/:id', financeController.updateVendor);

router.get('/customers', financeController.getCustomers);
router.post('/customers', financeController.createCustomer);
router.put('/customers/:id', financeController.updateCustomer);

// ============================================
// EXCHANGE RATES
// ============================================

router.get('/exchange-rates', financeController.getExchangeRates);
router.post('/exchange-rates', authorizeRoles('Admin', 'Finance Manager'), financeController.addExchangeRate);
router.get('/convert', financeController.convertCurrency);

// ============================================
// FINANCIAL STATEMENTS
// ============================================

router.get('/statements/balance-sheet', financeController.getBalanceSheet);
router.get('/statements/profit-loss', financeController.getProfitLoss);
router.get('/statements/cash-flow', financeController.getCashFlow);

module.exports = router;
