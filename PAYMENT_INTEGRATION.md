# Payment Integration Troubleshooting Guide

## Expected Backend Response Format

Ketika frontend mengirim booking request ke `/sport/booking/`, backend harus mengembalikan response dengan format:

```json
{
  "success": true,
  "code": 201,
  "message": "Booking berhasil dibuat",
  "data": {
    "booking_code": "SP-260204-BWBO",
    "total_amount": 150000,
    "payment": {
      // PAYMENT DATA HARUS ADA DI SINI
      // Format tergantung payment method yang dipilih
    }
  }
}
```

## Payment Data Format by Method

### 1. QRIS Payment
```json
"payment": {
  "transaction_id": "xxx",
  "order_id": "xxx",
  "payment_type": "qris",
  "qr_string": "xxx",
  "qr_url": "https://api.sandbox.midtrans.com/v2/qris/xxx.png",
  "expires_at": "2024-02-04 10:30:00",
  "transaction_status": "pending"
}
```

### 2. GoPay Payment
```json
"payment": {
  "transaction_id": "xxx",
  "order_id": "xxx",
  "payment_type": "gopay",
  "deeplink_url": "gojek://gopay/xxx",
  "qr_url": "https://api.sandbox.midtrans.com/v2/gopay/xxx.png",
  "actions": [
    {
      "name": "deeplink-redirect",
      "method": "GET",
      "url": "gojek://gopay/xxx"
    }
  ],
  "expires_at": "2024-02-04 10:30:00",
  "transaction_status": "pending"
}
```

### 3. Virtual Account (BCA, BNI, BRI, Mandiri, Permata)
```json
"payment": {
  "transaction_id": "xxx",
  "order_id": "xxx",
  "payment_type": "bank_transfer",
  "va_numbers": [
    {
      "bank": "bca",
      "va_number": "12345678901"
    }
  ],
  "expires_at": "2024-02-04 10:30:00",
  "transaction_status": "pending"
}
```

### 4. Over the Counter (Indomaret, Alfamart)
```json
"payment": {
  "transaction_id": "xxx",
  "order_id": "xxx",
  "payment_type": "cstore",
  "store": "indomaret",
  "payment_code": "1234567890123",
  "merchant_id": "MERCHANT_ID",
  "expires_at": "2024-02-04 10:30:00",
  "transaction_status": "pending"
}
```

### 5. Credit Card
```json
"payment": {
  "transaction_id": "xxx",
  "order_id": "xxx",
  "payment_type": "credit_card",
  "transaction_status": "capture",
  "masked_card": "481111-1114",
  "bank": "bni",
  "redirect_url": "https://api.sandbox.midtrans.com/v2/token/rba/redirect/xxx"
}
```

## Frontend Request Format

Frontend mengirim request dengan payload:

```javascript
{
  field_id: "field-uuid",
  date: "2024-02-04",
  slots: [
    { time: "08:00:00", formattedTime: "08:00", price: 150000 }
  ],
  customer_name: "John Doe",
  customer_phone: "08123456789",
  customer_email: "john@example.com",
  notes: "",
  enabled_payments: ["qris", "gopay", "bca_va", "bni_va", "bri_va"],
  
  // Hanya ada jika credit card dan sudah di-tokenize
  card_token: "xxx-xxx-xxx"
}
```

## Backend Integration Steps

### 1. Terima Request dari Frontend
```python
@api_view(['POST'])
def create_booking(request):
    # Parse request
    field_id = request.data.get('field_id')
    customer_name = request.data.get('customer_name')
    enabled_payments = request.data.get('enabled_payments', [])
    card_token = request.data.get('card_token')  # Only for credit card
```

### 2. Create Booking Record
```python
    # Create booking in database
    booking = Booking.objects.create(
        field_id=field_id,
        date=date,
        customer_name=customer_name,
        # ... other fields
    )
```

### 3. Call Midtrans Core API
```python
    import requests
    
    # Prepare Midtrans payload
    midtrans_payload = {
        "transaction_details": {
            "order_id": f"SP-{booking.id}",
            "gross_amount": int(total_amount)
        },
        "customer_details": {
            "first_name": customer_name,
            "email": customer_email,
            "phone": customer_phone
        }
    }
    
    # Add payment method specific data
    if 'credit_card' in enabled_payments and card_token:
        midtrans_payload["payment_type"] = "credit_card"
        midtrans_payload["credit_card"] = {
            "token_id": card_token,
            "authentication": True
        }
        endpoint = f"{MIDTRANS_BASE_URL}/charge"
    elif 'qris' in enabled_payments:
        midtrans_payload["payment_type"] = "qris"
        endpoint = f"{MIDTRANS_BASE_URL}/charge"
    elif 'gopay' in enabled_payments:
        midtrans_payload["payment_type"] = "gopay"
        midtrans_payload["gopay"] = {
            "enable_callback": True,
            "callback_url": f"{YOUR_CALLBACK_URL}"
        }
        endpoint = f"{MIDTRANS_BASE_URL}/charge"
    # ... handle other payment methods
    
    # Call Midtrans
    headers = {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'Authorization': f'Basic {base64_encode(SERVER_KEY + ":")}'
    }
    
    response = requests.post(endpoint, json=midtrans_payload, headers=headers)
    midtrans_response = response.json()
```

### 4. Return Response to Frontend
```python
    return Response({
        "success": True,
        "code": 201,
        "message": "Booking berhasil dibuat",
        "data": {
            "booking_code": booking.booking_code,
            "total_amount": total_amount,
            "payment": midtrans_response  # IMPORTANT: Include Midtrans response
        }
    }, status=201)
```

## Common Issues

### Issue 1: Payment data is null/empty
**Symptom**: Frontend shows "Instruksi Pembayaran Tidak Lengkap"
**Cause**: Backend tidak mengembalikan `payment` object di response
**Solution**: Pastikan backend memanggil Midtrans API dan menyertakan response di `data.payment`

### Issue 2: Transaksi tidak masuk ke Midtrans
**Symptom**: Tidak ada transaksi di Midtrans dashboard
**Cause**: Backend tidak memanggil Midtrans Core API `/charge` endpoint
**Solution**: Implementasi call ke Midtrans setelah booking dibuat

### Issue 3: Credit card token tidak terkirim
**Symptom**: Error "card_token required" dari Midtrans
**Cause**: Frontend tidak mengirim card_token atau backend tidak meneruskannya
**Solution**: 
- Pastikan frontend berhasil tokenize card (cek console log)
- Pastikan backend menerima dan meneruskan token ke Midtrans

## Debug Checklist

Frontend:
- [ ] Config Midtrans client_key diterima dari `/payment/config/`
- [ ] Midtrans script loaded successfully (✅ di console)
- [ ] Card tokenization berhasil (✅ Card token received di console)
- [ ] Payload terkirim dengan card_token (📤 di console)
- [ ] Response dari backend berisi payment object (✅ Booking response di console)

Backend:
- [ ] Server key Midtrans sudah dikonfigurasi
- [ ] Endpoint `/sport/booking/` menerima request
- [ ] Call Midtrans Core API berhasil
- [ ] Response Midtrans di-forward ke frontend di `data.payment`
- [ ] Status code 201 dan success: true

## Midtrans Documentation References

- Core API Docs: https://docs.midtrans.com/docs/custom-interface-core-api
- Card Payment: https://docs.midtrans.com/docs/coreapi-card-payment-integration
- Bank Transfer: https://docs.midtrans.com/docs/coreapi-core-api-bank-transfer-integration
- E-Money: https://docs.midtrans.com/docs/coreapi-e-money-integration
- Over the Counter: https://docs.midtrans.com/docs/coreapi-over-the-counter-payment-integration
- Advanced Features: https://docs.midtrans.com/docs/coreapi-advanced-features
