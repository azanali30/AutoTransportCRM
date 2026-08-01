<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Invoice {{ $invoice->invoice_no }}</title>
    <style>
        * {
            box-sizing: border-box;
        }
        body {
            font-family: 'Helvetica', Arial, sans-serif;
            margin: 0;
            padding: 0;
            color: #1f2937;
            font-size: 11px;
            line-height: 1.4;
        }
        .page {
            padding: 28px 36px;
        }

        /* ── Header ── */
        .header-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 14px;
        }
        .header-table td {
            vertical-align: top;
            padding: 0;
        }
        .company-logo {
            max-height: 46px;
            max-width: 170px;
        }
        .company-name {
            font-size: 18px;
            font-weight: bold;
            color: #00AEEF;
            letter-spacing: 0.5px;
        }
        .company-tagline {
            font-size: 9px;
            color: #6b7280;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        .invoice-title {
            font-size: 24px;
            font-weight: bold;
            color: #111827;
            text-align: right;
            letter-spacing: 1px;
        }
        .invoice-no {
            text-align: right;
            font-size: 11px;
            color: #6b7280;
            margin-top: 2px;
        }
        .status-badge {
            display: inline-block;
            padding: 3px 10px;
            border-radius: 9999px;
            font-size: 9px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-top: 4px;
        }
        .status-Paid { background: #d1fae5; color: #059669; }
        .status-Pending { background: #fef3c7; color: #d97706; }
        .status-Overdue { background: #fee2e2; color: #dc2626; }
        .status-Draft { background: #f1f5f9; color: #64748b; }
        .status-Sent { background: #eff6ff; color: #3b82f6; }
        .status-Cancelled { background: #f1f5f9; color: #64748b; }
        .status-PartiallyPaid { background: #fef3c7; color: #d97706; }

        /* ✅ Invoice Type Badge Styles */
        .invoice-type-badge {
            display: inline-block;
            padding: 3px 10px;
            border-radius: 9999px;
            font-size: 9px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-top: 4px;
        }
        .type-initial_deposit { background: #eff6ff; color: #3b82f6; }
        .type-spot_reservation { background: #fef3c7; color: #d97706; }
        .type-full_payment { background: #d1fae5; color: #059669; }
        .type-partial_payment { background: #fefce8; color: #ca8a04; }
        .type-balance_payment { background: #dbeafe; color: #2563eb; }
        .type-deposit_balance { background: #fdf4ff; color: #a855f7; }
        .type-default { background: #f1f5f9; color: #64748b; }

        .divider {
            border-top: 2px solid #00AEEF;
            margin: 10px 0 16px 0;
        }
        .divider-thin {
            border-top: 1px solid #e5e7eb;
            margin: 12px 0;
        }

        /* ── Bill To / Meta info ── */
        .meta-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 16px;
        }
        .meta-table td {
            vertical-align: top;
            padding: 0;
            width: 50%;
        }
        .label-sm {
            font-size: 8.5px;
            font-weight: 700;
            color: #9ca3af;
            text-transform: uppercase;
            letter-spacing: 0.8px;
            margin-bottom: 4px;
        }
        .bill-name {
            font-size: 13px;
            font-weight: bold;
            color: #111827;
            margin-bottom: 2px;
        }
        .bill-sub {
            font-size: 10.5px;
            color: #4b5563;
            margin-bottom: 1px;
        }
        .info-grid {
            width: 100%;
            border-collapse: collapse;
        }
        .info-grid td {
            padding: 2px 0;
            font-size: 10.5px;
        }
        .info-grid .k {
            color: #6b7280;
            width: 55%;
        }
        .info-grid .v {
            color: #111827;
            font-weight: 600;
            text-align: right;
        }

        /* ── Section heading ── */
        .section-head {
            font-size: 9px;
            font-weight: 700;
            color: #00AEEF;
            text-transform: uppercase;
            letter-spacing: 1px;
            margin-bottom: 6px;
            padding-bottom: 4px;
            border-bottom: 1px solid #e5e7eb;
        }

        /* ── Booking summary strip ── */
        .booking-strip {
            width: 100%;
            border-collapse: collapse;
            background: #f9fafb;
            border-radius: 6px;
            margin-bottom: 14px;
        }
        .booking-strip td {
            padding: 8px 12px;
            font-size: 10px;
            border-right: 1px solid #e5e7eb;
        }
        .booking-strip td:last-child {
            border-right: none;
        }
        .booking-strip .k {
            color: #9ca3af;
            font-size: 8.5px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 2px;
        }
        .booking-strip .v {
            font-weight: 700;
            color: #111827;
        }

        /* ── Locations ── */
        .locations-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 14px;
        }
        .locations-table td {
            width: 50%;
            vertical-align: top;
            padding: 0;
        }
        .locations-table td:first-child {
            padding-right: 8px;
        }
        .locations-table td:last-child {
            padding-left: 8px;
        }
        .location-box {
            border: 1px solid #e5e7eb;
            border-radius: 6px;
            padding: 10px 12px;
        }
        .location-tag {
            display: inline-block;
            font-size: 8px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            padding: 2px 8px;
            border-radius: 4px;
            margin-bottom: 6px;
        }
        .tag-pickup { background: #d1fae5; color: #059669; }
        .tag-delivery { background: #fee2e2; color: #dc2626; }
        .location-box .name {
            font-size: 11.5px;
            font-weight: bold;
            color: #111827;
            margin-bottom: 1px;
        }
        .location-box .line {
            font-size: 10px;
            color: #4b5563;
            margin-bottom: 1px;
        }
        .location-box .sched {
            font-size: 9px;
            color: #9ca3af;
            margin-top: 4px;
        }

        /* ── Vehicles ── */
        .vehicle-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 14px;
        }
        .vehicle-table th {
            background: #f3f4f6;
            padding: 6px 8px;
            text-align: left;
            font-size: 8.5px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            color: #6b7280;
            border-bottom: 1px solid #e5e7eb;
        }
        .vehicle-table td {
            padding: 6px 8px;
            font-size: 10px;
            border-bottom: 1px solid #f3f4f6;
            color: #1f2937;
        }
        .vehicle-table td.strong {
            font-weight: 700;
        }
        .badge-cond {
            display: inline-block;
            padding: 2px 7px;
            border-radius: 9999px;
            font-size: 8.5px;
            font-weight: 700;
            background: #d1fae5;
            color: #059669;
        }

        /* ── Totals ── */
        .totals-table {
            width: 260px;
            float: right;
            border-collapse: collapse;
            margin-top: 4px;
        }
        .totals-table td {
            padding: 4px 0;
            font-size: 10.5px;
        }
        .totals-table .k {
            color: #6b7280;
        }
        .totals-table .v {
            text-align: right;
            color: #111827;
            font-weight: 600;
        }
        .totals-table .total-row td {
            border-top: 2px solid #00AEEF;
            padding-top: 8px;
            font-size: 15px;
            font-weight: bold;
        }
        .totals-table .total-row .v {
            color: #00AEEF;
        }

        .clearfix {
            clear: both;
        }

        /* ── Notes ── */
        .notes-box {
            border: 1px solid #e5e7eb;
            border-radius: 6px;
            padding: 10px 12px;
            margin-top: 14px;
            background: #fafafa;
        }
        .notes-box .label-sm {
            margin-bottom: 3px;
        }
        .notes-box p {
            margin: 0;
            font-size: 10px;
            color: #374151;
        }

        /* ── Footer ── */
        .footer {
            border-top: 1px solid #e5e7eb;
            padding-top: 10px;
            margin-top: 24px;
            text-align: center;
            font-size: 9px;
            color: #9ca3af;
        }
    </style>
</head>
<body>
<div class="page">

    @php
        // ✅ Invoice Type Labels
        $typeLabels = [
            'initial_deposit' => 'Initial Deposit',
            'spot_reservation' => 'Spot Reservation',
            'full_payment' => 'Full Payment',
            'partial_payment' => 'Partial Payment',
            'balance_payment' => 'Balance Payment',
            'deposit_balance' => 'Deposit + Balance',
        ];
        $invoiceType = $invoice->invoice_type ?? 'full_payment';
        $typeLabel = $typeLabels[$invoiceType] ?? 'Standard Invoice';
    @endphp

    <!-- Header: Logo + Invoice title -->
    <table class="header-table">
        <tr>
            <td style="width: 55%;">
                @if(file_exists(public_path('images/logo.png')))
                    <img src="{{ public_path('images/logo.png') }}" class="company-logo">
                @else
                    <div class="company-name">NexRoute</div>
                    <div class="company-tagline">Transportation</div>
                @endif
            </td>
            <td style="width: 45%;">
                <div class="invoice-title">INVOICE</div>
                <div class="invoice-no">#{{ $invoice->invoice_no }}</div>
                <div style="text-align: right;">
                    <!-- ✅ Status Badge -->
                    <span class="status-badge status-{{ str_replace(' ', '', $invoice->status) }}">
                        {{ $invoice->status }}
                    </span>
                    <br>
                    <!-- ✅ Invoice Type Badge -->
                    @if($invoice->invoice_type)
                        <span class="invoice-type-badge type-{{ $invoice->invoice_type }}">
                            {{ $typeLabel }}
                        </span>
                    @endif
                </div>
            </td>
        </tr>
    </table>

    <div class="divider"></div>

    <!-- Bill To + Invoice meta -->
    <table class="meta-table">
        <tr>
            <td>
                <div class="label-sm">Bill To</div>
                <div class="bill-name">{{ $invoice->customer->name ?? 'N/A' }}</div>
                @if($invoice->customer->email ?? false)
                    <div class="bill-sub">{{ $invoice->customer->email }}</div>
                @endif
                @if($invoice->customer->phone ?? false)
                    <div class="bill-sub">{{ $invoice->customer->phone }}</div>
                @endif
            </td>
            <td>
                <table class="info-grid">
                    <tr>
                        <td class="k">Invoice Date</td>
                        <td class="v">{{ date('M d, Y', strtotime($invoice->invoice_date)) }}</td>
                    </tr>
                    <tr>
                        <td class="k">Due Date</td>
                        <td class="v">{{ $invoice->due_date ? date('M d, Y', strtotime($invoice->due_date)) : '—' }}</td>
                    </tr>
                    <tr>
                        <td class="k">Payment Method</td>
                        <td class="v">{{ $invoice->payment_method ?? '—' }}</td>
                    </tr>
                    <tr>
                        <td class="k">Booking Ref</td>
                        <td class="v">{{ $invoice->booking->reference ?? '—' }}</td>
                    </tr>
                    <!-- ✅ Invoice Type in Meta Info -->
                    <tr>
                        <td class="k">Invoice Type</td>
                        <td class="v">{{ $typeLabel }}</td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>

    @if($invoice->booking)
        <!-- Booking summary strip -->
        <table class="booking-strip">
            <tr>
                <td style="width: 25%;">
                    <div class="k">Customer</div>
                    <div class="v">{{ $invoice->booking->customer->name ?? 'N/A' }}</div>
                </td>
                <td style="width: 25%;">
                    <div class="k">Truck Type</div>
                    <div class="v">{{ $invoice->booking->truck_type ?? '—' }}</div>
                </td>
                <td style="width: 25%;">
                    <div class="k">Payment Mode</div>
                    <div class="v">{{ $invoice->booking->payment_mode ?? '—' }}</div>
                </td>
                <td style="width: 25%;">
                    <div class="k">Sales Amount</div>
                    <div class="v">${{ number_format($invoice->booking->sales_amount ?? 0, 2) }}</div>
                </td>
            </tr>
        </table>

        <!-- Pickup & Delivery -->
        <table class="locations-table">
            <tr>
                <td>
                    <div class="location-box">
                        <span class="location-tag tag-pickup">Pickup</span>
                        @if($invoice->booking->pickupAddress)
                            <div class="name">{{ $invoice->booking->pickupAddress->contact_name }}</div>
                            <div class="line">{{ $invoice->booking->pickupAddress->phone_primary }}</div>
                            <div class="line">{{ $invoice->booking->pickupAddress->address }}, {{ $invoice->booking->pickupAddress->city }}, {{ $invoice->booking->pickupAddress->state }} {{ $invoice->booking->pickupAddress->zip_code }}</div>
                            @if($invoice->booking->pickupAddress->scheduled_at)
                                <div class="sched">Scheduled: {{ date('M d, Y h:i A', strtotime($invoice->booking->pickupAddress->scheduled_at)) }}</div>
                            @endif
                        @else
                            <div class="line" style="color:#9ca3af;">No pickup location specified</div>
                        @endif
                    </div>
                </td>
                <td>
                    <div class="location-box">
                        <span class="location-tag tag-delivery">Delivery</span>
                        @if($invoice->booking->deliveryAddress)
                            <div class="name">{{ $invoice->booking->deliveryAddress->contact_name }}</div>
                            <div class="line">{{ $invoice->booking->deliveryAddress->phone_primary }}</div>
                            <div class="line">{{ $invoice->booking->deliveryAddress->address }}, {{ $invoice->booking->deliveryAddress->city }}, {{ $invoice->booking->deliveryAddress->state }} {{ $invoice->booking->deliveryAddress->zip_code }}</div>
                            @if($invoice->booking->deliveryAddress->scheduled_at)
                                <div class="sched">Scheduled: {{ date('M d, Y h:i A', strtotime($invoice->booking->deliveryAddress->scheduled_at)) }}</div>
                            @endif
                        @else
                            <div class="line" style="color:#9ca3af;">No delivery location specified</div>
                        @endif
                    </div>
                </td>
            </tr>
        </table>

        <!-- Vehicles -->
        @if($invoice->booking->vehicles && count($invoice->booking->vehicles) > 0)
            <div class="section-head">Vehicles ({{ count($invoice->booking->vehicles) }})</div>
            <table class="vehicle-table">
                <thead>
                    <tr>
                        <th>Make & Model</th>
                        <th>Year</th>
                        <th>VIN</th>
                        <th>Condition</th>
                        <th>Color</th>
                        <th>License</th>
                        <th>Brakes</th>
                        <th>Powered By</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach($invoice->booking->vehicles as $vehicle)
                        <tr>
                            <td class="strong">{{ $vehicle->brand }} {{ $vehicle->model }}</td>
                            <td>{{ $vehicle->make_year }}</td>
                            <td style="font-family: monospace;">{{ $vehicle->vin ?? '—' }}</td>
                            <td><span class="badge-cond">{{ $vehicle->running_condition }}</span></td>
                            <td>{{ $vehicle->color ?? '—' }}</td>
                            <td>{{ $vehicle->licence_number ?? '—' }}</td>
                            <td>{{ $vehicle->brakes }}</td>
                            <td>{{ $vehicle->powered_by }}</td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
        @endif
    @endif

    <!-- Totals -->
    <table class="totals-table">
        <tr>
            <td class="k">Subtotal</td>
            <td class="v">${{ number_format($invoice->amount, 2) }}</td>
        </tr>
        <tr>
            <td class="k">Tax</td>
            <td class="v">${{ number_format($invoice->tax, 2) }}</td>
        </tr>
        <tr>
            <td class="k">Discount</td>
            <td class="v">-${{ number_format($invoice->discount, 2) }}</td>
        </tr>
        <tr class="total-row">
            <td>Total</td>
            <td class="v">${{ number_format($invoice->total_amount, 2) }}</td>
        </tr>
    </table>
    <div class="clearfix"></div>

    <!-- Notes -->
    @if($invoice->notes)
        <div class="notes-box">
            <div class="label-sm">Notes</div>
            <p>{{ $invoice->notes }}</p>
        </div>
    @endif

    <!-- Footer -->
    <div class="footer">
        Thank you for your business &nbsp;•&nbsp; Invoice #{{ $invoice->invoice_no }} &nbsp;•&nbsp;
        Created: {{ date('M d, Y', strtotime($invoice->created_at)) }}
    </div>

</div>
</body>
</html>