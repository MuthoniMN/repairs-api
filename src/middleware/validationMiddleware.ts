import { body, validationResult } from 'express-validator';
import type { Request, Response, NextFunction } from 'express';

// Validation error handler middleware
export const handleValidationErrors = (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            error: 'Validation failed',
            details: errors.array()
        });
    }
    next();
};

// Auth validation
export const validateLogin = [
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Valid email is required'),
    body('password')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters long')
];

export const validateCreatePassword = [
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Valid email is required'),
    body('password')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters long'),
    body('token')
        .notEmpty()
        .withMessage('Token is required')
];

export const validateResetPassword = [
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Valid email is required'),
    body('password')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters long')
];

export const validateSendOtp = [
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Valid email is required')
];

export const validateVerifyOtp = [
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Valid email is required'),
    body('code')
        .isLength({ min: 4, max: 6 })
        .withMessage('OTP code must be 4-6 characters')
];

export const validateRefreshToken = [
    body('refreshToken')
        .notEmpty()
        .withMessage('Refresh token is required')
];

// Client validation
export const validateCreateClient = [
    body('name')
        .notEmpty()
        .withMessage('Name is required')
        .trim(),
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Valid email is required'),
    body('phoneNumber')
        .optional()
        .isMobilePhone('any')
        .withMessage('Valid phone number is required'),
    body('location')
        .optional()
        .isString()
        .withMessage('Location must be a string')
        .trim()
];

export const validateUpdateClient = [
    body('name')
        .optional()
        .isString()
        .withMessage('Name must be a string')
        .trim(),
    body('email')
        .optional()
        .isEmail()
        .normalizeEmail()
        .withMessage('Valid email is required'),
    body('phoneNumber')
        .optional()
        .isMobilePhone('any')
        .withMessage('Valid phone number is required'),
    body('location')
        .optional()
        .isString()
        .withMessage('Location must be a string')
        .trim()
];

// Contractor validation
export const validateCreateContractor = [
    body('name')
        .notEmpty()
        .withMessage('Name is required')
        .trim(),
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Valid email is required'),
    body('phoneNumber')
        .optional()
        .isMobilePhone('any')
        .withMessage('Valid phone number is required'),
    body('availability')
        .optional()
        .isIn(['available', 'busy', 'unavailable'])
        .withMessage('Availability must be one of: available, busy, unavailable')
];

export const validateUpdateContractor = [
    body('name')
        .optional()
        .isString()
        .withMessage('Name must be a string')
        .trim(),
    body('email')
        .optional()
        .isEmail()
        .normalizeEmail()
        .withMessage('Valid email is required'),
    body('phoneNumber')
        .optional()
        .isMobilePhone('any')
        .withMessage('Valid phone number is required'),
    body('availability')
        .optional()
        .isIn(['available', 'busy', 'unavailable'])
        .withMessage('Availability must be one of: available, busy, unavailable')
];

export const validateContractorPayment = [
    body('amount')
        .isFloat({ min: 0 })
        .withMessage('Amount must be a positive number'),
    body('method')
        .notEmpty()
        .withMessage('Payment method is required'),
    body('description')
        .optional()
        .isString()
        .withMessage('Description must be a string')
        .trim()
];

// Expense validation
export const validateCreateExpense = [
    body('amount')
        .isFloat({ min: 0 })
        .withMessage('Amount must be a positive number'),
    body('description')
        .notEmpty()
        .withMessage('Description is required')
        .trim(),
    body('category')
        .notEmpty()
        .withMessage('Category is required')
        .trim(),
    body('supplierId')
        .optional()
        .isUUID()
        .withMessage('Valid supplier ID is required'),
    body('contractorId')
        .optional()
        .isUUID()
        .withMessage('Valid contractor ID is required'),
    body('date')
        .optional()
        .isISO8601()
        .withMessage('Valid date is required')
];

export const validateUpdateExpense = [
    body('amount')
        .optional()
        .isFloat({ min: 0 })
        .withMessage('Amount must be a positive number'),
    body('description')
        .optional()
        .isString()
        .withMessage('Description must be a string')
        .trim(),
    body('category')
        .optional()
        .isString()
        .withMessage('Category must be a string')
        .trim(),
    body('supplierId')
        .optional()
        .isUUID()
        .withMessage('Valid supplier ID is required'),
    body('contractorId')
        .optional()
        .isUUID()
        .withMessage('Valid contractor ID is required'),
    body('date')
        .optional()
        .isISO8601()
        .withMessage('Valid date is required')
];

// Invite validation
export const validateCreateInvite = [
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Valid email is required')
];

export const validateUpdateInvite = [
    body('email')
        .optional()
        .isEmail()
        .normalizeEmail()
        .withMessage('Valid email is required'),
    body('status')
        .optional()
        .isIn(['pending', 'accepted', 'expired'])
        .withMessage('Status must be one of: pending, accepted, expired')
];

// Invoice validation
export const validateCreateInvoice = [
    body('amount')
        .isFloat({ min: 0 })
        .withMessage('Amount must be a positive number'),
    body('clientId')
        .isUUID()
        .withMessage('Valid client ID is required'),
    body('status')
        .optional()
        .isIn(['paid', 'unpaid', 'overdue'])
        .withMessage('Status must be one of: paid, unpaid, overdue'),
    body('dueDate')
        .isISO8601()
        .withMessage('Valid due date is required')
];

export const validateUpdateInvoice = [
    body('amount')
        .optional()
        .isFloat({ min: 0 })
        .withMessage('Amount must be a positive number'),
    body('clientId')
        .optional()
        .isUUID()
        .withMessage('Valid client ID is required'),
    body('status')
        .optional()
        .isIn(['paid', 'unpaid', 'overdue'])
        .withMessage('Status must be one of: paid, unpaid, overdue'),
    body('dueDate')
        .optional()
        .isISO8601()
        .withMessage('Valid due date is required')
];

// Payment validation
export const validateCreatePayment = [
    body('amount')
        .isFloat({ min: 0 })
        .withMessage('Amount must be a positive number'),
    body('invoiceId')
        .isUUID()
        .withMessage('Valid invoice ID is required'),
    body('status')
        .optional()
        .isIn(['paid', 'pending', 'failed'])
        .withMessage('Status must be one of: paid, pending, failed'),
    body('date')
        .isISO8601()
        .withMessage('Valid date is required')
];

export const validateUpdatePayment = [
    body('amount')
        .optional()
        .isFloat({ min: 0 })
        .withMessage('Amount must be a positive number'),
    body('invoiceId')
        .optional()
        .isUUID()
        .withMessage('Valid invoice ID is required'),
    body('status')
        .optional()
        .isIn(['paid', 'pending', 'failed'])
        .withMessage('Status must be one of: paid, pending, failed'),
    body('date')
        .optional()
        .isISO8601()
        .withMessage('Valid date is required')
];

// Product validation
export const validateCreateProduct = [
    body('name')
        .notEmpty()
        .withMessage('Name is required')
        .trim(),
    body('price')
        .isFloat({ min: 0 })
        .withMessage('Price must be a positive number'),
    body('stock')
        .optional()
        .isInt({ min: 0 })
        .withMessage('Stock must be a non-negative integer')
];

export const validateUpdateProduct = [
    body('name')
        .optional()
        .isString()
        .withMessage('Name must be a string')
        .trim(),
    body('price')
        .optional()
        .isFloat({ min: 0 })
        .withMessage('Price must be a positive number'),
    body('stock')
        .optional()
        .isInt({ min: 0 })
        .withMessage('Stock must be a non-negative integer')
];

export const validateProductAttachment = [
    body('title')
        .notEmpty()
        .withMessage('Title is required')
        .trim()
];

// Sale validation
export const validateCreateSale = [
    body('productId')
        .isUUID()
        .withMessage('Valid product ID is required'),
    body('quantity')
        .isInt({ min: 1 })
        .withMessage('Quantity must be at least 1'),
    body('price')
        .isFloat({ min: 0 })
        .withMessage('Price must be a positive number')
];

// User validation
export const validateUpdateUser = [
    body('name')
        .optional()
        .isString()
        .withMessage('Name must be a string')
        .trim(),
    body('email')
        .optional()
        .isEmail()
        .normalizeEmail()
        .withMessage('Valid email is required'),
    body('phoneNumber')
        .optional()
        .isMobilePhone('any')
        .withMessage('Valid phone number is required')
];

export const validateAssignRole = [
    body('role')
        .notEmpty()
        .withMessage('Role is required')
        .trim()
];

// Job Card validation
export const validateCreateJobCard = [
    body('title')
        .notEmpty()
        .withMessage('Title is required')
        .trim(),
    body('price')
        .isFloat({ min: 0 })
        .withMessage('Price must be a positive number'),
    body('description')
        .optional()
        .isString()
        .withMessage('Description must be a string')
        .trim(),
    body('slug')
        .optional()
        .isString()
        .withMessage('Slug must be a string')
        .trim(),
    body('status')
        .optional()
        .isIn(['draft', 'in-progress', 'pending', 'completed'])
        .withMessage('Status must be one of: draft, in-progress, pending, completed'),
    body('jobs')
        .optional()
        .isUUID()
        .withMessage('Valid job ID is required'),
    body('logged_by')
        .optional()
        .isUUID()
        .withMessage('Valid user ID is required'),
    body('contractor')
        .optional()
        .isUUID()
        .withMessage('Valid contractor ID is required'),
    body('invoice')
        .optional()
        .isUUID()
        .withMessage('Valid invoice ID is required')
];

export const validateUpdateJobCard = [
    body('title')
        .optional()
        .isString()
        .withMessage('Title must be a string')
        .trim(),
    body('price')
        .optional()
        .isFloat({ min: 0 })
        .withMessage('Price must be a positive number'),
    body('description')
        .optional()
        .isString()
        .withMessage('Description must be a string')
        .trim(),
    body('slug')
        .optional()
        .isString()
        .withMessage('Slug must be a string')
        .trim(),
    body('status')
        .optional()
        .isIn(['draft', 'in-progress', 'pending', 'completed'])
        .withMessage('Status must be one of: draft, in-progress, pending, completed'),
    body('jobs')
        .optional()
        .isUUID()
        .withMessage('Valid job ID is required'),
    body('logged_by')
        .optional()
        .isUUID()
        .withMessage('Valid user ID is required'),
    body('contractor')
        .optional()
        .isUUID()
        .withMessage('Valid contractor ID is required'),
    body('invoice')
        .optional()
        .isUUID()
        .withMessage('Valid invoice ID is required')
];
