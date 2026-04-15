exports.buildEmail = (user, orderItems, shippingDetails) => {
    const orderTemplates = orderItems.map(item => `
        <tr style="border-bottom:1px solid #ccc;padding:10px 0;">
            <td><img src="${item.productImage}" width="70" /></td>
            <td style="padding:0 10px;">
                <strong>${item.productName}</strong><br />
                Price: $${item.productPrice}<br />
                Quantity: ${item.quantity}<br />
                Size: ${item.selectedSize || 'N/A'}<br />
                Colour: ${item.selectedColour || 'N/A'}
            </td>
        </tr>
    `).join('');

    const html = `
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body { font-family: Arial, sans-serif; color: #333; }
            .container { width: 90%; max-width: 600px; margin: auto; }
            .header { background: #111827; color: #fff; padding: 20px; text-align: center; }
            .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #777; }
            table { width: 100%; border-collapse: collapse; }
            td { vertical-align: top; padding: 10px 0; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h2>Your Order Confirmation</h2>
                <p>Thanks for shopping with Ecomly, ${user.name}!</p>
            </div>

            <h3>Order Details</h3>
            <table>
                ${orderTemplates}
            </table>

            <h3>Shipping Address</h3>
            <p>
                ${shippingDetails.line1 || ''} ${shippingDetails.line2 || ''}<br />
                ${shippingDetails.city}, ${shippingDetails.postalCode}<br />
                ${shippingDetails.country}<br />
                Phone: ${shippingDetails.phone}
            </p>

            <h3>Total Paid: $${orderItems.reduce((acc, item) => acc + (item.productPrice * item.quantity), 0)}</h3>

            <div class="footer">
                <p>&copy; ${new Date().getFullYear()} Ecomly. All rights reserved.</p>
            </div>
        </div>
    </body>
    </html>
    `;

    return html;
};
