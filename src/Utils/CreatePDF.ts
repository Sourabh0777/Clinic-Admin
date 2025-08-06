import {Alert} from 'react-native';
import RNHTMLtoPDF from 'react-native-html-to-pdf';
import RNFS from 'react-native-fs';
import RNPrint from 'react-native-print';

export const CreatePdf = async (appointment: any) => {
  const formattedDate = new Date(appointment.appointmentDate);
  const htmlContent = `
    <!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>
body {
   font-family: Arial, sans-serif;
   margin: 20;
   padding: 0;
   background-color: #fff;
   color: #000;
}

header {
   display: flex;
   justify-content: space-between;
   align-items: center;
   padding: 10px 20px;
   background-color: #fff;
   box-shadow: 0px 0px 5px #000;
}

h1 {
   margin: 0;
   font-size: 2.5em;
}

h1 span {
   color: #ffc107;
}

h2 {
   margin: 0;
   font-size: 1.5em;
   text-align: center;
   background-color: #000;
   color: #fff;
   padding: 10px;
}

table {
   width: 100%;
   border-collapse: collapse;
   margin-top: 20px;
}

th, td {
   text-align: left;
   padding: 8px;
   border-bottom: 1px solid #ddd;
}

th {
   background-color: #f2f2f2;
}

tr:nth-child(even) {
   background-color: #f2f2f2;
}

tr:nth-child(odd) {
   background-color: #fff;
}

.signature-section {
   display: flex;
   justify-content: space-between;
   align-items: center;
   margin-top: 20px;
}

.signature-box {
   flex: 1;
}

.signature-box h3 {
   margin-bottom: 10px;
}

.signature-box p {
   margin: 0;
}

.total-amount {
   text-align: right;
   font-weight: bold;
}

.details {
   margin-top: 20px;
   font-size: 1.2em;
}

.details-row {
   display: flex;
   justify-content: space-between;
   margin-bottom: 10px;
}

.footer {
   position: fixed;
   left: 0;
   bottom: 0;
   width: 100%;
   background-color: #fff;
   color: black;
   text-align: center;
   padding: 5px 0;
   font-size: 0.8em;
}
</style>
</head>
<body>
   <header>
       <h1>Mittal Hospital</h1>
       <div class="address">
    <div class="address-row">
        <span>Address: Near Bus Stand</span>
    </div>
    <div class="address-row">
        <span>Adjoining Mittal Medicos,</span>
    </div>
    <div class="address-row">
        <span>Barnala, Punjab</span>
    </div>
    <div class="address-row">
        <span>Phone: 9962432912</span>
    </div>
    <div class="address-row">
        <span>Email: info@mittalhospital.com</span>
    </div>
</div>

   </header>
   <h2>Appointment Receipt</h2>
   <div class="details">
       <div class="details-row">
           <span>Appointment No.: ${appointment.appointmentId}</span>
           <span>Date:${formattedDate.toLocaleDateString('en-GB', {
             year: 'numeric',
             month: 'long',
             day: 'numeric',
           })}</span>
       </div>
       <div class="details-row">
           <span>Patient: ${appointment.user.firstName} ${
    appointment.user.lastName
  }</span>
           <span>Age: ${appointment.user.age} years</span>
           <span>Gender: ${appointment.user.gender}</span>
       </div>
   </div>
   <table>
       <thead>
           <tr>
               <th>#</th>
               <th>Item Name</th>
               <th>Amount (in Rs.)</th>
           </tr>
       </thead>
       <tbody>
           <tr>
               <td>1</td>
               <td>Appoint Fee (${appointment.doctor.firstName} ${
    appointment.doctor.lastName
  })</td>
               <td>${appointment.totalAmount}</td>
           </tr>
           
       </tbody>
   </table>
  
   <div class="signature-section">
       <div class="signature-box">
           <p>_______________________</p>
       </div>
       <div class="total-amount">
           <h3>Total: Rs. ${appointment.totalAmount}</h3>
       </div>
   </div>
  
   
</body>
</html>

  `;

  try {
    const options = {
      html: htmlContent,
      fileName: `appointment-${appointment.appointmentId}`,
      directory: 'Documents',
    };

    const file = await RNHTMLtoPDF.convert(options);
    const downloadsPath = `${RNFS.DownloadDirectoryPath}/Receipt-${appointment.appointmentId}.pdf`;

    // Move the PDF to the downloads folder
    if (file.filePath) {
      await RNFS.moveFile(file.filePath, downloadsPath);
    } else {
      console.error('File path is undefined or null');
    }
    // Open the PDF file for printing
    await RNPrint.print({filePath: downloadsPath});
  } catch (error) {
    console.error(error);
    Alert.alert('Error', 'An error occurred while creating the PDF.');
  }
};

// <div class="footer">
//        Get well soon
//    </div>
