<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Invoice {{ $invoice->invoice_no }}</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            background: #f4f4f4;
            margin: 0;
            padding: 20px;
        }
        .container {
            max-width: 600px;
            margin: 0 auto;
            background: white;
            border-radius: 10px;
            padding: 30px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .header {
            text-align: center;
            border-bottom: 2px solid #00AEEF;
            padding-bottom: 20px;
            margin-bottom: 30px;
        }
        .header h1 {
            color: #00AEEF;
            margin: 0;
        }
        .content {
            padding: 20px 0;
        }
        .invoice-details {
            background: #f8f9fa;
            padding: 15px;
            border-radius: 8px;
            margin: 20px 0;
        }
        .invoice-details table {
            width: 100%;
            border-collapse: collapse;
        }
        .invoice-details td {
            padding: 5px 10px;
        }
        .invoice-details .label {
            color: #666;
            font-weight: bold;
        }
        .total {
            font-size: 18px;
            font-weight: bold;
            color: #00AEEF;
        }
        .footer {
            text-align: center;
            color: #999;
            font-size: 12px;
            border-top: 1px solid #e5e7eb;
            padding-top: 20px;
            margin-top: 30px;
        }
        .btn {
            display: inline-block;
            background: #00AEEF;
            color: white;
            padding: 10px 25px;
            border-radius: 5px;
            text-decoration: none;
            margin-top: 20px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Invoice #{{ $invoice->invoice_no }}</h1>
            <p style="color: #666;">Thank you for your business!</p>
        </div>

        <div class="content">
            <p>Dear <strong>{{ $invoice->customer->name }}</strong>,</p>
            <p>Please find your invoice attached to this email.</p>

            <div class="invoice-details">
                <table>
                    <tr>
                        <td class="label">Invoice No:</td>
                        <td>{{ $invoice->invoice_no }}</td>
                    </tr>
                    <tr>
                        <td class="label">Date:</td>
                        <td>{{ date('F d, Y', strtotime($invoice->invoice_date)) }}</td>
                    </tr>
                    <tr>
                        <td class="label">Due Date:</td>
                        <td>{{ $invoice->due_date ? date('F d, Y', strtotime($invoice->due_date)) : '—' }}</td>
                    </tr>
                    <tr>
                        <td class="label">Status:</td>
                        <td>{{ $invoice->status }}</td>
                    </tr>
                    <tr>
                        <td class="label">Total Amount:</td>
                        <td class="total">${{ number_format($invoice->total_amount, 2) }}</td>
                    </tr>
                </table>
            </div>

            @if($invoice->notes)
                <p><strong>Notes:</strong> {{ $invoice->notes }}</p>
            @endif

            <p style="text-align: center;">
                <a href="{{ route('sales.invoices.show', $invoice->id) }}" class="btn">View Invoice</a>
            </p>

            <p style="color: #666; font-size: 14px;">
                If you have any questions, please don't hesitate to contact us.
            </p>
        </div>

        <div class="footer">
            <p>This is a system generated invoice. Please do not reply to this email.</p>
            <p>&copy; {{ date('Y') }} NexRoute Transportation. All rights reserved.</p>
        </div>
    </div>
</body>
</html>