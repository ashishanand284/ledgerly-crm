/**
 * Invoice Calculation Utilities
 * Implements the exact business logic formulas
 */

/**
 * Calculate GST amount
 * Formula: gst_amount = (gst_percentage × base_amount) / 100
 * @param {number} baseAmount - The base amount before GST
 * @param {number} gstPercentage - GST percentage (e.g., 18 for 18%)
 * @returns {number} GST amount
 */
const calculateGstAmount = (baseAmount, gstPercentage) => {
  return (gstPercentage * baseAmount) / 100;
};

/**
 * Calculate total amount (base + GST)
 * Formula: total_amount = base_amount + gst_amount
 * @param {number} baseAmount - The base amount
 * @param {number} gstAmount - Calculated GST amount
 * @returns {number} Total amount
 */
const calculateTotalAmount = (baseAmount, gstAmount) => {
  return baseAmount + gstAmount;
};

/**
 * Calculate TDS amount
 * Formula: tds_amount = (tds_percentage × base_amount) / 100
 * @param {number} baseAmount - The base amount before TDS
 * @param {number} tdsPercentage - TDS percentage (e.g., 10 for 10%)
 * @returns {number} TDS amount
 */
const calculateTdsAmount = (baseAmount, tdsPercentage) => {
  return (tdsPercentage * baseAmount) / 100;
};

/**
 * Calculate net receivable
 * Formula: net_receivable = total_amount - tds_amount
 * @param {number} totalAmount - Total amount including GST
 * @param {number} tdsAmount - Calculated TDS amount
 * @returns {number} Net receivable amount
 */
const calculateNetReceivable = (totalAmount, tdsAmount) => {
  return totalAmount - tdsAmount;
};

/**
 * Calculate all invoice amounts at once
 * @param {number} baseAmount - Base amount
 * @param {number} gstPercentage - GST percentage
 * @param {number} tdsPercentage - TDS percentage
 * @returns {Object} All calculated amounts
 */
const calculateInvoiceAmounts = (baseAmount, gstPercentage = 0, tdsPercentage = 0) => {
  const gstAmount = calculateGstAmount(baseAmount, gstPercentage);
  const totalAmount = calculateTotalAmount(baseAmount, gstAmount);
  const tdsAmount = calculateTdsAmount(baseAmount, tdsPercentage);
  const netReceivable = calculateNetReceivable(totalAmount, tdsAmount);

  return {
    baseAmount: parseFloat(baseAmount.toFixed(2)),
    gstPercentage: parseFloat(gstPercentage.toFixed(2)),
    tdsPercentage: parseFloat(tdsPercentage.toFixed(2)),
    gstAmount: parseFloat(gstAmount.toFixed(2)),
    totalAmount: parseFloat(totalAmount.toFixed(2)),
    tdsAmount: parseFloat(tdsAmount.toFixed(2)),
    netReceivable: parseFloat(netReceivable.toFixed(2))
  };
};

/**
 * Calculate due date based on invoice date and payment cycle
 * Formula: due_date = invoice_date + client.payment_cycle_days
 * @param {Date|string} invoiceDate - The invoice date
 * @param {number} paymentCycleDays - Payment cycle in days (15/30/45/60)
 * @returns {Date} Due date
 */
const calculateDueDate = (invoiceDate, paymentCycleDays) => {
  const date = new Date(invoiceDate);
  date.setDate(date.getDate() + paymentCycleDays);
  return date;
};

/**
 * Determine invoice status based on payment and due date
 * @param {Date|string} dueDate - The due date
 * @param {number} totalPaid - Total amount paid
 * @param {number} totalAmount - Total invoice amount
 * @returns {string} Status: 'Pending', 'Paid', or 'Overdue'
 */
const calculateInvoiceStatus = (dueDate, totalPaid, totalAmount) => {
  // If fully paid, status is Paid
  if (totalPaid >= totalAmount) {
    return 'Paid';
  }

  // Check if overdue
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDate);
  due.setHours(0, 0, 0, 0);

  if (today > due) {
    return 'Overdue';
  }

  return 'Pending';
};

/**
 * Calculate payment difference
 * Formula: difference_amount = total_amount - amount_received
 * @param {number} totalAmount - Total invoice amount
 * @param {number} amountReceived - Amount received
 * @returns {number} Difference amount
 */
const calculatePaymentDifference = (totalAmount, amountReceived) => {
  return totalAmount - amountReceived;
};

module.exports = {
  calculateGstAmount,
  calculateTotalAmount,
  calculateTdsAmount,
  calculateNetReceivable,
  calculateInvoiceAmounts,
  calculateDueDate,
  calculateInvoiceStatus,
  calculatePaymentDifference
};