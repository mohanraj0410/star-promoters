import PDFDocument from "pdfkit";
import { formatIstDateTime, formatPaiseToInr } from "@star-promoters/utils";

export function generateReservationReceiptPdf(data: {
  ref: string;
  type: string;
  projectName: string;
  projectArea: string;
  reraNo?: string | null;
  dtcpNo?: string | null;
  plotNo?: string | null;
  plotSizeCents?: number | null;
  plotFacing?: string | null;
  buyerName: string;
  buyerMobile: string;
  buyerEmail: string;
  buyerCity: string;
  buyerCountry: string;
  nri: boolean;
  amountPaise: number;
  gatewayPaymentId: string;
  paidAt: Date;
  validUntil?: Date | null;
}): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 48 });
    const chunks: Buffer[] = [];

    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", (err) => reject(err));

    // Header band
    doc.rect(0, 0, doc.page.width, 95).fill("#0F2C4F");
    doc.fillColor("#B8923D").fontSize(11).text("OFFICIAL ONLINE RESERVATION RECEIPT", 48, 24);
    doc
      .fillColor("#FFFFFF")
      .fontSize(20)
      .text("Star Promoters and Town City Developers Pvt. Ltd.", 48, 42);
    doc
      .fillColor("#CBD5E0")
      .fontSize(10)
      .text("Pothanur, Chettipalayam Road, Coimbatore | Ph: 75027 51555", 48, 68);

    doc.moveDown(3);
    doc.fillColor("#0F2C4F").fontSize(15).text(`Reference: ${data.ref}`, 48, 120);
    doc
      .fillColor("#2D3748")
      .fontSize(10)
      .text(`Issued At: ${formatIstDateTime(data.paidAt)}`, 48, 142);

    const rows: Array<[string, string]> = [
      ["Reservation Type", data.type === "LAUNCH" ? "Priority Launch Reservation" : "Online Plot Reservation"],
      ["Project", `${data.projectName} (${data.projectArea})`],
      ["Approvals", `DTCP: ${data.dtcpNo || "—"} | RERA: ${data.reraNo || "—"}`],
      ["Plot / Unit", data.plotNo ? `Plot ${data.plotNo} (${data.plotSizeCents ?? "—"} cents, ${data.plotFacing ?? "—"})` : "Priority Launch Queue (Plot Assigned on Launch Day)"],
      ["Buyer Name", data.buyerName],
      ["Mobile / Email", `${data.buyerMobile} / ${data.buyerEmail}`],
      ["Location / NRI", `${data.buyerCity}, ${data.buyerCountry}${data.nri ? " (NRI)" : ""}`],
      ["Reservation Fee Paid", formatPaiseToInr(data.amountPaise)],
      ["Payment Gateway ID", data.gatewayPaymentId],
      ["Valid Until", data.validUntil ? formatIstDateTime(data.validUntil) : "Launch Day Queue Priority"],
    ];

    let y = 175;
    for (const [label, value] of rows) {
      doc.rect(48, y, doc.page.width - 96, 26).fill(y % 52 === 0 ? "#F7FAFC" : "#FFFFFF");
      doc.fillColor("#4A5568").fontSize(10).text(label, 58, y + 8, { width: 170 });
      doc.fillColor("#0F2C4F").fontSize(10).text(value, 235, y + 8, { width: 300 });
      y += 26;
    }

    y += 20;
    doc
      .fillColor("#2D3748")
      .fontSize(9.5)
      .text(
        "Note: This Rs. 10,000 online reservation holds the selected plot for 5 days from payment confirmation and is adjusted against the plot price upon signing the Agreement for Sale. Valid exclusively under Star Promoters Reservation Terms.",
        48,
        y,
        { width: doc.page.width - 96, lineGap: 4 }
      );

    doc.end();
  });
}
