'use strict';

const express = require('express');
const healthRoutes = require('./health.routes');
const authRoutes = require('../modules/auth/auth.routes');
const approvalRoutes = require('../modules/approvals/approval.routes');
const auditRoutes = require('../modules/audit/audit.routes');
const memberRoutes = require('../modules/members/member.routes');
const accountRoutes = require('../modules/accounts/account.routes');
const productRoutes = require('../modules/products/product.routes');
const societyRoutes = require('../modules/society/society.routes');
const receiptRoutes = require('../modules/receipts/receipt.routes');
const dpsRoutes = require('../modules/dps/dps.routes');
const fdrRoutes = require('../modules/fdr/fdr.routes');
const loanRoutes = require('../modules/loans/loan.routes');
const userRoutes = require('../modules/users/user.routes');
const collectionRoutes = require('../modules/collections/collection.routes');
const accountingRoutes = require('../modules/accounting/accounting.routes');
const payrollRoutes = require('../modules/payroll/payroll.routes');
const profitRoutes = require('../modules/profit/profit.routes');
const reportRoutes = require('../modules/reports/report.routes');
const documentRoutes = require('../modules/documents/document.routes');

const router = express.Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/approvals', approvalRoutes);
router.use('/audit-logs', auditRoutes);
router.use('/members', memberRoutes);
router.use('/accounts', accountRoutes);
router.use('/products', productRoutes);
router.use('/society', societyRoutes);
router.use('/receipts', receiptRoutes);
router.use('/dps', dpsRoutes);
router.use('/fdr', fdrRoutes);
router.use('/loans', loanRoutes);
router.use('/users', userRoutes);
router.use('/collections', collectionRoutes);
router.use('/accounting', accountingRoutes);
router.use('/payroll', payrollRoutes);
router.use('/profit', profitRoutes);
router.use('/reports', reportRoutes);
router.use('/documents', documentRoutes);

module.exports = router;
