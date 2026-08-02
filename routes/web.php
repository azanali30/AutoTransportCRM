<?php

use App\Http\Controllers\Admin\BookingController as AdminBookingController;
use App\Http\Controllers\Admin\CarrierController as AdminCarrierController;
use App\Http\Controllers\Admin\CustomerController as AdminCustomerController;
use App\Http\Controllers\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Admin\PaymentController as AdminPaymentController;
use App\Http\Controllers\Admin\InvoiceController as AdminInvoiceController;
use App\Http\Controllers\Admin\AdminNotificationController;
use App\Http\Controllers\Admin\ReportController;
use App\Http\Controllers\Admin\SettingController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Dispatcher\BookingController as DispatchBookingController;
use App\Http\Controllers\Dispatcher\CarrierController;
use App\Http\Controllers\Dispatcher\DashboardController as DispatcherDashboardController;
use App\Http\Controllers\Dispatcher\DispatchController;
use App\Http\Controllers\Dispatcher\DispatchNotificationController;
use App\Http\Controllers\Sales\AssignedLeadController;
use App\Http\Controllers\Sales\BookingController as SalesBookingController;
use App\Http\Controllers\Sales\CustomerController;
use App\Http\Controllers\Sales\DashboardController as SalesDashboardController;
use App\Http\Controllers\Sales\InvoiceController;
use App\Http\Controllers\Sales\SalesNotificationController;
use App\Http\Controllers\Sales\PaymentController;
use App\Http\Controllers\uship\UshipLeadController;
use App\Http\Controllers\uship\UshipNotificationController;

use Laravel\Fortify\Http\Controllers\ConfirmablePasswordController;

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', fn () => redirect()->route('login'))->name('home');

Route::get('/user/confirm-password', [ConfirmablePasswordController::class, 'show'])
    ->middleware(['auth'])
    ->name('password.confirm');

// ✅ POST request: Password verify karega aur redirect karega (JSON/Redirect)
Route::post('/user/confirm-password', [ConfirmablePasswordController::class, 'store'])
    ->middleware(['auth']);

// API endpoint for customer dropdowns
Route::get('/api/customers/dropdown', [CustomerController::class, 'getCustomersForDropdown'])
    ->middleware(['auth'])
    ->name('api.customers.dropdown');

// ─── Admin Routes ──────────────────────
Route::middleware(['auth', 'verified', 'role:admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        // Dashboard
        Route::get('dashboard', [AdminDashboardController::class, 'index'])->name('dashboard');

        // Users Management
        Route::resource('users', UserController::class)->names([
            'index' => 'users',
            'create' => 'users.create',
            'store' => 'users.store',
            'show' => 'users.show',
            'edit' => 'users.edit',
            'update' => 'users.update',
            'destroy' => 'users.destroy',
        ]);

        // Customers Management
        Route::resource('customers', AdminCustomerController::class)->names([
            'index' => 'customers',
            'create' => 'customers.create',
            'store' => 'customers.store',
            'show' => 'customers.show',
            'edit' => 'customers.edit',
            'update' => 'customers.update',
            'destroy' => 'customers.destroy',
        ]);

        // Bookings Management
        Route::resource('bookings', AdminBookingController::class)->names([
            'index' => 'bookings',
            'show' => 'bookings.show',
            'edit' => 'bookings.edit',
            'update' => 'bookings.update',
            'destroy' => 'bookings.destroy',
        ]);

        // Carriers Management
        Route::resource('carriers', AdminCarrierController::class)->names([
            'index' => 'carriers',
            'create' => 'carriers.create',
            'store' => 'carriers.store',
            'show' => 'carriers.show',
            'edit' => 'carriers.edit',
            'update' => 'carriers.update',
            'destroy' => 'carriers.destroy',
        ]);

        // Payment Routes
        Route::get('/payments', [AdminPaymentController::class, 'index'])->name('payments');
        Route::get('/payments/{payment}', [AdminPaymentController::class, 'show'])->name('payments.show');
        Route::get('/payments/create', [AdminPaymentController::class, 'create'])->name('payments.create');
        Route::post('/payments', [AdminPaymentController::class, 'store'])->name('payments.store');
        Route::get('/payments/{payment}/edit', [AdminPaymentController::class, 'edit'])->name('payments.edit');
        Route::put('/payments/{payment}', [AdminPaymentController::class, 'update'])->name('payments.update');
        Route::delete('/payments/{payment}', [AdminPaymentController::class, 'destroy'])->name('payments.destroy');
        Route::patch('/payments/{payment}/status', [AdminPaymentController::class, 'updateStatus'])->name('payments.status');

        // Invoice Routes
        Route::get('/invoices', [AdminInvoiceController::class, 'index'])->name('invoices');
        Route::get('/invoices/{invoice}', [AdminInvoiceController::class, 'show'])->name('invoices.show');
        Route::get('/invoices/{invoice}/download-pdf', [AdminInvoiceController::class, 'downloadPDF'])->name('invoices.download-pdf');
        Route::post('/invoices/{invoice}/send-email', [AdminInvoiceController::class, 'sendEmail'])->name('invoices.send-email');
        Route::patch('/invoices/{invoice}/status', [AdminInvoiceController::class, 'updateStatus'])->name('invoices.status');

        // Notifications - Admin
        Route::get('notifications', [AdminNotificationController::class, 'index'])->name('notifications');
        Route::patch('notifications/{notification}/read', [AdminNotificationController::class, 'markAsRead'])->name('notifications.read');
        Route::post('notifications/read-all', [AdminNotificationController::class, 'markAllRead'])->name('notifications.read-all');
        Route::delete('notifications/{notification}', [AdminNotificationController::class, 'destroy'])->name('notifications.destroy');
        Route::delete('notifications/delete-all', [AdminNotificationController::class, 'destroyAll'])->name('notifications.delete-all');
        Route::get('notifications/unread', [AdminNotificationController::class, 'getUnread'])->name('notifications.unread');

        // Reports
        Route::get('reports', [ReportController::class, 'index'])->name('reports');

        // Settings
        // Route::get('settings', [SettingController::class, 'index'])->name('settings');
        // Route::post('settings', [SettingController::class, 'update'])->name('settings.update');

        // Carrier Bulk Actions
        Route::post('carriers/bulk-delete', [AdminCarrierController::class, 'bulkDelete'])->name('carriers.bulk-delete');
        Route::post('carriers/{carrier}/toggle-status', [AdminCarrierController::class, 'toggleStatus'])->name('carriers.toggle-status');
    });

// ─── Sales Agent Routes ──────────────
Route::middleware(['auth', 'verified', 'role:sales_agent'])
    ->prefix('sales')
    ->name('sales.')
    ->group(function () {
        // Dashboard
        Route::get('/dashboard', [SalesDashboardController::class, 'index'])->name('dashboard');


        // Customers
        Route::get('leads', [CustomerController::class, 'index'])->name('customers');
        Route::get('leads/new', [CustomerController::class, 'create'])->name('customers.new');
        Route::post('leads', [CustomerController::class, 'store'])->name('customers.store');
        Route::get('leads/{customer}', [CustomerController::class, 'show'])->name('customers.show');
        Route::get('leads/{customer}/edit', [CustomerController::class, 'edit'])->name('customers.edit');
        Route::put('leads/{customer}', [CustomerController::class, 'update'])->name('customers.update');
        Route::delete('leads/{customer}', [CustomerController::class, 'destroy'])->name('customers.destroy');

        // Orders (Sales uses BookingController)
        Route::get('orders', [SalesBookingController::class, 'index'])->name('orders');
        Route::get('orders/new', [SalesBookingController::class, 'create'])->name('orders.new');
        Route::post('orders', [SalesBookingController::class, 'store'])->name('orders.store');
        Route::get('orders/{booking}', [SalesBookingController::class, 'show'])->name('orders.show');
        Route::get('orders/{booking}/edit', [SalesBookingController::class, 'edit'])->name('orders.edit');
        Route::put('orders/{booking}', [SalesBookingController::class, 'update'])->name('orders.update');
        Route::delete('orders/{booking}', [SalesBookingController::class, 'destroy'])->name('orders.destroy');

        // Payments
        Route::get('payments', [PaymentController::class, 'index'])->name('payments');
        Route::get('payments/new', [PaymentController::class, 'create'])->name('payments.new');
        Route::post('payments', [PaymentController::class, 'store'])->name('payments.store');
        Route::get('payments/{payment}', [PaymentController::class, 'show'])->name('payments.show');
        Route::get('payments/{payment}/edit', [PaymentController::class, 'edit'])->name('payments.edit');
        Route::put('payments/{payment}', [PaymentController::class, 'update'])->name('payments.update');
        Route::delete('payments/{payment}', [PaymentController::class, 'destroy'])->name('payments.destroy');

        // Invoice Routes
        Route::get('/invoices', [InvoiceController::class, 'index'])->name('invoices');
        Route::get('/invoices/create', [InvoiceController::class, 'create'])->name('invoices.create');
        Route::post('/invoices', [InvoiceController::class, 'store'])->name('invoices.store');
        Route::get('/invoices/{invoice}', [InvoiceController::class, 'show'])->name('invoices.show');
        Route::get('/invoices/{invoice}/edit', [InvoiceController::class, 'edit'])->name('invoices.edit');
        Route::put('/invoices/{invoice}', [InvoiceController::class, 'update'])->name('invoices.update');
        Route::delete('/invoices/{invoice}', [InvoiceController::class, 'destroy'])->name('invoices.destroy');

        // PDF & Email Routes
        Route::get('/invoices/{invoice}/download-pdf', [InvoiceController::class, 'downloadPDF'])->name('invoices.download-pdf');
        Route::get('/invoices/{invoice}/preview-pdf', [InvoiceController::class, 'previewPDF'])->name('invoices.preview-pdf');
        Route::post('/invoices/{invoice}/send-email', [InvoiceController::class, 'sendEmail'])->name('invoices.send-email');
        Route::put('/invoices/{invoice}/status', [InvoiceController::class, 'updateStatus'])->name('invoices.update-status');

        // Assigned Leads
        Route::get('assigned-leads', [AssignedLeadController::class, 'index'])->name('assigned-leads');
        Route::get('assigned-leads/{id}', [AssignedLeadController::class, 'show'])->name('assigned-leads.show');
        Route::patch('assigned-leads/{id}/status', [AssignedLeadController::class, 'updateStatus'])->name('assigned-leads.status');
        Route::post('assigned-leads/{id}/notes', [AssignedLeadController::class, 'addNote'])->name('assigned-leads.notes');
        Route::post('assigned-leads/{id}/convert-to-quote', [AssignedLeadController::class, 'convertToQuote'])->name('assigned-leads.convert');

        // Notifications (Sales)
        Route::get('notifications', [SalesNotificationController::class, 'index'])->name('notifications');
        Route::get('notifications/unread', [SalesNotificationController::class, 'getUnread'])->name('notifications.unread');
        Route::patch('notifications/{notification}/read', [SalesNotificationController::class, 'markAsRead'])->name('notifications.read');
        Route::post('notifications/read-all', [SalesNotificationController::class, 'markAllRead'])->name('notifications.read-all');
        Route::delete('notifications/{notification}', [SalesNotificationController::class, 'destroy'])->name('notifications.destroy');
        Route::delete('notifications/delete-all', [SalesNotificationController::class, 'destroyAll'])->name('notifications.delete-all');
        Route::delete('notifications/delete-read', [SalesNotificationController::class, 'destroyRead'])->name('notifications.delete-read');
        Route::post('notifications/mark-all-unread', [SalesNotificationController::class, 'markAllUnread'])->name('notifications.mark-all-unread');
        Route::get('notifications/stats', [SalesNotificationController::class, 'getStats'])->name('notifications.stats');
        Route::get('notifications/paginated', [SalesNotificationController::class, 'getPaginated'])->name('notifications.paginated');
        Route::get('notifications/types', [SalesNotificationController::class, 'getTypes'])->name('notifications.types');

        // Static Pages
        Route::inertia('uship', 'sales/Uship')->name('uship');
        Route::inertia('activity', 'sales/activity')->name('activity');
        Route::inertia('quotes', 'sales/quotes')->name('quotes');
        Route::inertia('profile', 'sales/profile')->name('profile');
    });

// ─── Dispatcher Routes ──────────────
Route::middleware(['auth', 'verified', 'role:dispatcher'])
    ->prefix('dispatch')
    ->name('dispatch.')
    ->group(function () {
        // Dashboard
        Route::get('dashboard', [DispatcherDashboardController::class, 'index'])->name('dashboard');

        // Bookings - Using Dispatcher's BookingController
        Route::get('bookings', [DispatchBookingController::class, 'index'])->name('bookings');
        Route::get('bookings/{booking}', [DispatchBookingController::class, 'show'])->name('bookings.show');
        Route::get('bookings/{booking}/edit', [DispatchBookingController::class, 'edit'])->name('bookings.edit');
        Route::put('bookings/{booking}', [DispatchBookingController::class, 'update'])->name('bookings.update');

        // Booking status updates
        Route::patch('bookings/{booking}/status', [DispatchBookingController::class, 'updateStatus'])->name('bookings.status');
        Route::patch('bookings/{booking}/dispatch-status', [DispatchBookingController::class, 'updateDispatchStatus'])->name('bookings.dispatch-status');
        Route::post('bookings/{booking}/assign-carrier', [DispatchBookingController::class, 'assignCarrier'])->name('bookings.assign-carrier');

        // Dispatch Board
        Route::get('board', [DispatchController::class, 'index'])->name('board');
        Route::get('carriers/available', [DispatchController::class, 'getCarriers'])->name('carriers.available');

        // Carrier Routes (Dispatcher)
        Route::get('carriers', [CarrierController::class, 'index'])->name('carriers');
        Route::get('carriers/{carrier}', [CarrierController::class, 'show'])->name('carriers.show');
        Route::get('carriers/{carrier}/edit', [CarrierController::class, 'edit'])->name('carriers.edit');
        Route::put('carriers/{carrier}', [CarrierController::class, 'update'])->name('carriers.update');
        Route::delete('carriers/{carrier}', [CarrierController::class, 'destroy'])->name('carriers.destroy');
        Route::post('carriers', [CarrierController::class, 'store'])->name('carriers.store');

        // Notifications (Dispatcher)
        Route::get('notifications', [DispatchNotificationController::class, 'index'])->name('notifications');
        Route::patch('notifications/{notification}/read', [DispatchNotificationController::class, 'markAsRead'])->name('notifications.read');
        Route::post('notifications/read-all', [DispatchNotificationController::class, 'markAllRead'])->name('notifications.read-all');
        Route::delete('notifications/{notification}', [DispatchNotificationController::class, 'destroy'])->name('notifications.destroy');
        Route::delete('notifications/delete-all', [DispatchNotificationController::class, 'destroyAll'])->name('notifications.delete-all');
        Route::get('notifications/unread', [DispatchNotificationController::class, 'getUnread'])->name('notifications.unread');

        // Profile
        Route::get('profile', function () {
            return Inertia::render('dispatch/profile');
        })->name('profile');
    });

// ─── UShip Agent Routes ──────────────
Route::middleware(['auth', 'verified', 'role:uship_agent'])
    ->prefix('uship')
    ->name('uship.')
    ->group(function () {
        Route::get('dashboard', [UshipLeadController::class, 'dashboard'])->name('dashboard');

        // UShip Leads CRUD
        Route::get('leads', [UshipLeadController::class, 'index'])->name('leads');
        Route::get('leads/create', [UshipLeadController::class, 'create'])->name('leads.create');
        Route::post('leads', [UshipLeadController::class, 'store'])->name('leads.store');
        Route::get('leads/{lead}', [UshipLeadController::class, 'show'])->name('leads.show');
        Route::get('leads/{lead}/edit', [UshipLeadController::class, 'edit'])->name('leads.edit');
        Route::put('leads/{lead}', [UshipLeadController::class, 'update'])->name('leads.update');
        Route::delete('leads/{lead}', [UshipLeadController::class, 'destroy'])->name('leads.destroy');
        Route::post('leads/{lead}/assign', [UshipLeadController::class, 'assign'])->name('leads.assign');

        // Notifications (UShip)
        Route::get('notifications', [SalesNotificationController::class, 'index'])->name('notifications');
        Route::patch('notifications/{notification}/read', [SalesNotificationController::class, 'markAsRead'])->name('notifications.read');
        Route::post('notifications/read-all', [SalesNotificationController::class, 'markAllRead'])->name('notifications.read-all');
        Route::delete('notifications/{notification}', [SalesNotificationController::class, 'destroy'])->name('notifications.destroy');
        Route::delete('notifications/delete-all', [SalesNotificationController::class, 'destroyAll'])->name('notifications.delete-all');
        Route::get('notifications/unread', [SalesNotificationController::class, 'getUnread'])->name('notifications.unread');

        // Today's leads count API
        Route::get('/today-leads-count', [UshipLeadController::class, 'getTodayLeadsCount'])
            ->name('today-leads-count');

        // Profile
        Route::get('profile', function () {
            return Inertia::render('uship/profile');
        })->name('profile');
    });

// ─── Legacy Redirect ──────────────────
Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', fn () => redirect()->to(auth()->user()->dashboardRoute()))->name('dashboard');
});

require __DIR__.'/settings.php';