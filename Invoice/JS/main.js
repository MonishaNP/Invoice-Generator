document.addEventListener('DOMContentLoaded', function () {
    const productForm = document.getElementById('productForm');
    const addProductBtn = document.querySelector('.add-product-btn');
    const invoicePreviewContainer = document.getElementById('invoicePreviewContainer');
    const invoicePreview = document.getElementById('invoicePreview');
    const downloadPDFBtn = document.getElementById('downloadPDFBtn');
    const generateInvoiceBtn = document.getElementById('generateInvoiceBtn');

    invoicePreviewContainer.style.display = 'none';

    // Helper: calculate values for a product row
    function recalcRow(row) {
        const qtyInput = row.querySelector('.productQty');
        const priceInput = row.querySelector('.productPrice');
        const gstInput = row.querySelector('.productGST');
        const subtotalInput = row.querySelector('.productSubtotal');
        const gstAmtInput = row.querySelector('.productGstAmt');
        const totalInput = row.querySelector('.productTotal');

        let qty = parseFloat(qtyInput.value) || 0;
        let price = parseFloat(priceInput.value) || 0;
        let gstStr = gstInput.value.trim();
        if (gstStr.endsWith('%')) gstStr = gstStr.slice(0, -1);
        let gstPercent = parseFloat(gstStr) || 0;

        let subtotal = qty * price;
        let gstAmt = subtotal * gstPercent / 100;
        let total = subtotal + gstAmt;

        subtotalInput.value = subtotal.toFixed(2);
        gstAmtInput.value = gstAmt.toFixed(2);
        totalInput.value = total.toFixed(2);

        recalcTotals();
    }

    // Calculate grand totals of all products
    function recalcTotals() {
        let subtotal = 0, gstTotal = 0, grandTotal = 0;
        productForm.querySelectorAll('.product-row').forEach(row => {
            subtotal += parseFloat(row.querySelector('.productSubtotal').value) || 0;
            gstTotal += parseFloat(row.querySelector('.productGstAmt').value) || 0;
            grandTotal += parseFloat(row.querySelector('.productTotal').value) || 0;
        });
        document.getElementById('summarySubtotal').textContent = subtotal.toFixed(2);
        document.getElementById('summaryGST').textContent = gstTotal.toFixed(2);
        document.getElementById('summaryTotal').textContent = grandTotal.toFixed(2);
    }

    // Attach listeners on inputs to recalc totals dynamically
    function attachListeners(row) {
        ['.productQty', '.productPrice', '.productGST'].forEach(sel => {
            row.querySelector(sel).addEventListener('input', () => recalcRow(row));
        });
    }

    // Add new product row dynamic clone
    function addProductRow() {
        const firstRow = productForm.querySelector('.product-row');
        const newRow = firstRow.cloneNode(true);

        newRow.querySelector('.productName').value = '';
        newRow.querySelector('.productQty').value = 1;
        newRow.querySelector('.productPrice').value = 0;
        newRow.querySelector('.productGST').value = '18%';
        newRow.querySelector('.productSubtotal').value = '0.00';
        newRow.querySelector('.productGstAmt').value = '0.00';
        newRow.querySelector('.productTotal').value = '0.00';

        productForm.insertBefore(newRow, addProductBtn);
        attachListeners(newRow);
    }

    // Attach listeners initially on existing rows
    productForm.querySelectorAll('.product-row').forEach(row => attachListeners(row));

    // Add product button event
    addProductBtn.addEventListener('click', e => {
        e.preventDefault();
        addProductRow();
    });

    // Validate form before generating invoice
    function validateForm() {
        const customerName = document.getElementById('customerName').value.trim();
        if (!customerName) {
            alert("Please enter Customer Name");
            document.getElementById('customerName').focus();
            return false;
        }
        const customerEmail = document.getElementById('customerEmail').value.trim();
        if (!customerEmail) {
            alert("Please enter Customer Email");
            document.getElementById('customerEmail').focus();
            return false;
        }
        const customerPhone = document.getElementById('customerPhone').value.trim();
        if (!customerPhone) {
            alert("Please enter Customer Phone");
            document.getElementById('customerPhone').focus();
            return false;
        }
        const customerAddress = document.getElementById('customerAddress').value.trim();
        if (!customerAddress) {
            alert("Please enter Customer Address");
            document.getElementById('customerAddress').focus();
            return false;
        }

        let validProduct = false;
        productForm.querySelectorAll('.product-row').forEach(row => {
            const pName = row.querySelector('.productName').value.trim();
            const pQty = parseInt(row.querySelector('.productQty').value);
            if (pName.length > 0 && pQty > 0) validProduct = true;
        });
        if (!validProduct) {
            alert('Please add at least one product with valid name and quantity.');
            return false;
        }
        return true;
    }

    // Generate invoice preview
    generateInvoiceBtn.addEventListener('click', e => {
        e.preventDefault();
        if (!validateForm()) return;

        const customerName = document.getElementById('customerName').value;
        const customerEmail = document.getElementById('customerEmail').value;
        const customerPhone = document.getElementById('customerPhone').value;
        const customerAddress = document.getElementById('customerAddress').value;
        const invoiceDate = document.getElementById('invoiceDate').value;
        const dueDate = document.getElementById('dueDate').value;
        const notes = document.getElementById('notes').value || '-';

        let productRowsHtml = '';
        productForm.querySelectorAll('.product-row').forEach(row => {
            const pName = row.querySelector('.productName').value.trim();
            if (!pName) return; // skip empty product row
            const qty = row.querySelector('.productQty').value;
            const price = parseFloat(row.querySelector('.productPrice').value).toFixed(2);
            const gst = row.querySelector('.productGST').value;
            const subtotal = row.querySelector('.productSubtotal').value;
            const gstAmt = row.querySelector('.productGstAmt').value;
            const total = row.querySelector('.productTotal').value;

            productRowsHtml += `<tr>
          <td>${pName}</td>
          <td>${qty}</td>
          <td>₹${price}</td>
          <td>${gst}</td>
          <td>₹${subtotal}</td>
          <td>₹${gstAmt}</td>
          <td>₹${total}</td>
      </tr>`;
        });

        const subtotal = document.getElementById('summarySubtotal').textContent;
        const gstTotal = document.getElementById('summaryGST').textContent;
        const grandTotal = document.getElementById('summaryTotal').textContent;

        invoicePreview.innerHTML = `
      <h2>Invoice Preview</h2>
      <div><b>Customer Name:</b> ${customerName}</div>
      <div><b>Email:</b> ${customerEmail}</div>
      <div><b>Phone:</b> ${customerPhone}</div>
      <div><b>Address:</b> ${customerAddress}</div>
      <div class="table-responsive" style="overflow-x:auto; margin-top:15px;">
        <table border="1" cellpadding="6" cellspacing="0" style="width: 100%; border-collapse: collapse;">
          <thead style="background:#f6f6f6;">
            <tr>
              <th>Product Name</th><th>Qty</th><th>Price/Unit</th><th>GST %</th><th>Subtotal</th><th>GST Amt</th><th>Total</th>
            </tr>
          </thead>
          <tbody>${productRowsHtml}</tbody>
        </table>
      </div>
      <div style="margin-top: 20px;">
        <strong>Subtotal:</strong> ₹${subtotal}<br />
        <strong>Total GST:</strong> ₹${gstTotal}<br />
        <strong>Grand Total:</strong> ₹${grandTotal}
      </div>
      <div style="margin-top: 20px;">
        <strong>Invoice Date:</strong> ${invoiceDate}<br />
        <strong>Due Date:</strong> ${dueDate}<br />
        <strong>Notes:</strong> ${notes}
      </div>`;

        invoicePreviewContainer.style.display = 'block';
        invoicePreviewContainer.scrollIntoView({ behavior: 'smooth' });
    });

    downloadPDFBtn.addEventListener('click', () => {
        html2canvas(invoicePreview, { scale: 2 }).then(canvas => {
            const imgData = canvas.toDataURL('image/png');
            const pdf = new window.jspdf.jsPDF('p', 'pt', 'a4');
            const margin = 20;
            const pdfWidth = pdf.internal.pageSize.getWidth() - margin * 2;
            const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

            pdf.addImage(imgData, 'PNG', margin, margin, pdfWidth, pdfHeight);
            pdf.save('invoice.pdf');
        });
    });
});
