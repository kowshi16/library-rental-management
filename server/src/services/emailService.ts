
import nodemailer from "nodemailer";

interface RentalEmailData {
    name: string;
    email: string;
    orderId: string;
    totalFee: number;
    rentalDate: Date;
    dueDate: Date;
    items: {
        title: string;
        format: string;
        quantity: number;
        rentalFee: number;
    }[];
}

const sendRentalConfirmation = async (
    data: RentalEmailData
): Promise<void> => {
    const emailUser = process.env.EMAIL_USER;
    const emailPass = process.env.EMAIL_PASS;

    if (!emailUser || !emailPass) {
        throw new Error("Email credentials are not configured.");
    }

    const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: emailUser,
            pass: emailPass,
        },
    });

    const itemsHtml = data.items.map((item) => `
        <tr>
            <td>${item.title}</td>
            <td>${item.format}</td>
            <td>${item.quantity}</td>
            <td>LKR ${item.rentalFee * item.quantity}</td>
        </tr>
    `).join("");

    await transporter.sendMail({
        from: emailUser,
        to: data.email,
        subject: "Your Library Rental Confirmation",
        html: `
            <h2>Rental Confirmation</h2>

            <p>Hello ${data.name},</p>

            <p>Your book rental has been confirmed successfully.</p>

            <p><strong>Order ID:</strong> ${data.orderId}</p>

            <h3>Rental Details</h3>

            <table border="1" cellpadding="8" cellspacing="0">
                <tr>
                    <th>Book</th>
                    <th>Format</th>
                    <th>Quantity</th>
                    <th>Rental Fee</th>
                </tr>
                ${itemsHtml}
            </table>

            <h3>Total: LKR ${data.totalFee}</h3>

            <p>Rental Date: ${data.rentalDate.toDateString()}</p>

            <p>Due Date: ${data.dueDate.toDateString()}</p>

            <p>Please return your rented books by the due date.</p>

            <p>Thank you for using our Library Rental System!</p>
        `,
    });
};

export default sendRentalConfirmation;
