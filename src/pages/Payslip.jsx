import React, { useEffect, useState } from 'react';
import { Container, Button, Spinner, Alert } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import { FaPrint, FaArrowLeft, FaDownload } from 'react-icons/fa';
import api from '../services/api';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { useSelector } from 'react-redux';

// Utility to convert number to words
function numberToWords(num) {
  const a = ['','One ','Two ','Three ','Four ', 'Five ','Six ','Seven ','Eight ','Nine ','Ten ','Eleven ','Twelve ','Thirteen ','Fourteen ','Fifteen ','Sixteen ','Seventeen ','Eighteen ','Nineteen '];
  const b = ['', '', 'Twenty','Thirty','Forty','Fifty', 'Sixty','Seventy','Eighty','Ninety'];

  if ((num = num.toString()).length > 9) return 'overflow';
  let n = ('000000000' + num).substr(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
  if (!n) return; let str = '';
  str += (n[1] != 0) ? (a[Number(n[1])] || b[n[1][0]] + ' ' + a[n[1][1]]) + 'Crore ' : '';
  str += (n[2] != 0) ? (a[Number(n[2])] || b[n[2][0]] + ' ' + a[n[2][1]]) + 'Lakh ' : '';
  str += (n[3] != 0) ? (a[Number(n[3])] || b[n[3][0]] + ' ' + a[n[3][1]]) + 'Thousand ' : '';
  str += (n[4] != 0) ? (a[Number(n[4])] || b[n[4][0]] + ' ' + a[n[4][1]]) + 'Hundred ' : '';
  str += (n[5] != 0) ? ((str != '') ? 'and ' : '') + (a[Number(n[5])] || b[n[5][0]] + ' ' + a[n[5][1]]) : '';
  return str.trim();
}

const Payslip = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector(state => state.auth);
  const [salary, setSalary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const fetchSalary = async () => {
      try {
        let res;
        if (user?.role === 'Employee' && user?.employeeDetails?.id) {
          res = await api.get(`/salary/employee/${user.employeeDetails.id}`);
        } else {
          res = await api.get('/salary');
        }
        
        const found = res.data.find(s => String(s.id) === String(id));
        if (found) {
          setSalary(found);
        } else {
          setError('Salary record not found or you do not have permission.');
        }
        setLoading(false);
      } catch (err) {
        setError('Failed to fetch salary details.');
        setLoading(false);
      }
    };
    fetchSalary();
  }, [id, user]);

  if (loading) return <Spinner animation="border" className="d-block mx-auto mt-5" />;
  if (error) return <Alert variant="danger" className="m-4">{error}</Alert>;
  if (!salary) return <Alert variant="warning" className="m-4">No data found</Alert>;

  const emp = salary?.Employee || {};
  
  const totalEarnings = parseFloat(salary?.basic_salary || 0) + parseFloat(salary?.hra || 0) + parseFloat(salary?.bonus || 0) + parseFloat(salary?.pf_earnings || 0) + parseFloat(salary?.flexible_benefit || 0) + parseFloat(salary?.professional_tax_earnings || 0);
  const additionalBenefits = parseFloat(salary?.additional_benefits || 0);
  
  const totalMisc = parseFloat(salary?.mobile || 0) + parseFloat(salary?.weekend_allowance || 0) + parseFloat(salary?.incentive || 0) + parseFloat(salary?.reimbursement || 0);
  
  const totalDeductions = parseFloat(salary?.income_tax || 0) + parseFloat(salary?.lop_deduction || 0) + parseFloat(salary?.pf_deduction || 0) + parseFloat(salary?.professional_tax_deduction || 0);
  
  const netPay = (totalEarnings + additionalBenefits + totalMisc - totalDeductions) || 0;
  const netPayWords = (numberToWords(Math.round(netPay)) || 'Zero') + ' Rupees Only';

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    setDownloading(true);
    const input = document.getElementById('printable-salary-slip');

    if (!input) {
      setDownloading(false);
      return;
    }

    html2canvas(input, { scale: 2 }).then((canvas) => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Salary_Slip_${emp?.first_name || 'Employee'}_${salary?.month || 'Month'}.pdf`);
      setDownloading(false);
    }).catch(err => {
      console.error('Error generating PDF', err);
      setDownloading(false);
    });
  };

  return (
    <Container fluid className="py-4 bg-light min-vh-100">
      <div className="d-flex justify-content-between mb-3 d-print-none px-5">
        <Button variant="secondary" onClick={() => navigate(-1)}><FaArrowLeft /> Back</Button>
        <div className="d-flex gap-2">
          <Button variant="info" className="text-white" onClick={handleDownloadPDF} disabled={downloading}>
            {downloading ? <Spinner size="sm" /> : <FaDownload />} Download PDF
          </Button>
          <Button variant="primary" onClick={handlePrint}><FaPrint /> Print Payslip</Button>
        </div>
      </div>

      <div id="printable-salary-slip" className="payslip-container bg-white mx-auto shadow-sm p-4" style={{ maxWidth: '900px', border: '2px solid #000' }}>
        
        {/* Header */}
        <div style={{ backgroundColor: '#90d1df', borderBottom: '2px solid #000', padding: '10px' }} className="d-flex justify-content-between align-items-center">
          <div className="flex-grow-1 text-center">
            <h2 className="mb-1" style={{ fontWeight: 'bold', fontSize: '24px' }}>Yashitpro IT Consulting Private Limited</h2>
            <h5 className="mb-0 mt-3" style={{ fontWeight: 'bold' }}>PAY SLIP FOR THE MONTH OF {String(salary?.month || '').toUpperCase()}</h5>
          </div>
          {/* Logo Placeholder - User can replace with actual logo later */}
          <div style={{ width: '120px', textAlign: 'center', backgroundColor: '#fff', padding: '5px' }}>
             <img src="/logo192.png" alt="Logo" style={{ maxHeight: '60px' }} onError={(e) => e.target.style.display='none'} />
             <div style={{ color: '#d34354', fontWeight: 'bold', fontSize: '12px' }}>YASHITPRO</div>
          </div>
        </div>

        {/* Employee Details Table */}
        <table style={{ width: '100%', borderCollapse: 'collapse', borderBottom: '2px solid #000' }}>
          <tbody>
            <tr style={{ borderBottom: '1px solid #000' }}>
              <td style={{ width: '25%', padding: '4px 8px', fontWeight: 'bold', borderRight: '1px solid #000' }}>Employee Code</td>
              <td style={{ width: '25%', padding: '4px 8px', borderRight: '2px solid #000' }}>{emp?.emp_id || ''}</td>
              <td style={{ width: '25%', padding: '4px 8px', fontWeight: 'bold', borderRight: '1px solid #000' }}>Bank Name</td>
              <td style={{ width: '25%', padding: '4px 8px' }}>{emp?.bank_name || ''}</td>
            </tr>
            <tr style={{ borderBottom: '1px solid #000' }}>
              <td style={{ padding: '4px 8px', fontWeight: 'bold', borderRight: '1px solid #000' }}>Employee Name</td>
              <td style={{ padding: '4px 8px', borderRight: '2px solid #000' }}>{emp?.first_name || ''} {emp?.last_name || ''}</td>
              <td style={{ padding: '4px 8px', fontWeight: 'bold', borderRight: '1px solid #000' }}>Bank Account No.</td>
              <td style={{ padding: '4px 8px' }}>{emp?.bank_account || ''}</td>
            </tr>
            <tr style={{ borderBottom: '1px solid #000' }}>
              <td style={{ padding: '4px 8px', fontWeight: 'bold', borderRight: '1px solid #000' }}>Designation</td>
              <td style={{ padding: '4px 8px', borderRight: '2px solid #000' }}>{emp?.User?.Role?.name || ''}</td>
              <td style={{ padding: '4px 8px', fontWeight: 'bold', borderRight: '1px solid #000' }}>Date of Joining</td>
              <td style={{ padding: '4px 8px' }}>{emp?.createdAt ? new Date(emp.createdAt).toLocaleDateString('en-GB') : ''}</td>
            </tr>
            <tr style={{ borderBottom: '1px solid #000' }}>
              <td style={{ padding: '4px 8px', fontWeight: 'bold', borderRight: '1px solid #000' }}>Department</td>
              <td style={{ padding: '4px 8px', borderRight: '2px solid #000' }}>{emp?.Department?.name || ''}</td>
              <td style={{ padding: '4px 8px', fontWeight: 'bold', borderRight: '1px solid #000' }}>PAN Number</td>
              <td style={{ padding: '4px 8px' }}>{emp?.pan_number || ''}</td>
            </tr>
            <tr style={{ borderBottom: '1px solid #000' }}>
              <td style={{ padding: '4px 8px', fontWeight: 'bold', borderRight: '1px solid #000' }}>Location</td>
              <td style={{ padding: '4px 8px', borderRight: '2px solid #000' }}>Pune</td>
              <td style={{ padding: '4px 8px', fontWeight: 'bold', borderRight: '1px solid #000' }}>UAN NO.</td>
              <td style={{ padding: '4px 8px' }}>{emp.uan_no || ''}</td>
            </tr>
            <tr style={{ borderBottom: '1px solid #000' }}>
              <td style={{ padding: '4px 8px', fontWeight: 'bold', borderRight: '1px solid #000' }}>No. Of Working Days</td>
              <td style={{ padding: '4px 8px', borderRight: '2px solid #000' }}>{salary.working_days}</td>
              <td colSpan="2" style={{ backgroundColor: '#fff' }}></td>
            </tr>
            <tr>
              <td style={{ padding: '4px 8px', fontWeight: 'bold', borderRight: '1px solid #000' }}>LOP</td>
              <td style={{ padding: '4px 8px', borderRight: '2px solid #000' }}>{salary.lop_days}</td>
              <td colSpan="2" style={{ backgroundColor: '#fff' }}></td>
            </tr>
          </tbody>
        </table>

        {/* Salary Components Table */}
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', borderBottom: '2px solid #000' }}>
          <thead>
            <tr style={{ backgroundColor: '#90d1df', borderBottom: '2px solid #000' }}>
              <th colSpan="2" style={{ width: '40%', padding: '15px 8px', textAlign: 'center', borderRight: '2px solid #000' }}>EARNINGS</th>
              <th colSpan="2" style={{ width: '30%', padding: '15px 8px', textAlign: 'center', borderRight: '2px solid #000' }}>MISCELLANEOUS</th>
              <th colSpan="2" style={{ width: '30%', padding: '15px 8px', textAlign: 'center' }}>DEDUCTIONS</th>
            </tr>
          </thead>
          <tbody>
            {/* Row 1 */}
            <tr style={{ borderBottom: '1px solid #000' }}>
              <td style={{ padding: '4px 8px', borderRight: '1px solid #000', width: '25%' }}>BASIC</td>
              <td style={{ padding: '4px 8px', borderRight: '2px solid #000', width: '15%' }}>{salary.basic_salary}</td>
              <td style={{ padding: '4px 8px', borderRight: '1px solid #000', width: '20%' }}>MOBILE</td>
              <td style={{ padding: '4px 8px', borderRight: '2px solid #000', width: '10%' }}>{salary.mobile}</td>
              <td style={{ padding: '4px 8px', borderRight: '1px solid #000', width: '20%' }}>INCOME TAX</td>
              <td style={{ padding: '4px 8px', width: '10%' }}>{salary.income_tax}</td>
            </tr>
            {/* Row 2 */}
            <tr style={{ borderBottom: '1px solid #000' }}>
              <td style={{ padding: '4px 8px', borderRight: '1px solid #000' }}>HRA</td>
              <td style={{ padding: '4px 8px', borderRight: '2px solid #000' }}>{salary.hra}</td>
              <td style={{ padding: '4px 8px', borderRight: '1px solid #000' }}>WEEKEND ALLOWANCE</td>
              <td style={{ padding: '4px 8px', borderRight: '2px solid #000' }}>{salary.weekend_allowance}</td>
              <td style={{ padding: '4px 8px', borderRight: '1px solid #000' }}>LOP</td>
              <td style={{ padding: '4px 8px' }}>{salary.lop_deduction}</td>
            </tr>
            {/* Row 3 */}
            <tr style={{ borderBottom: '1px solid #000' }}>
              <td style={{ padding: '4px 8px', borderRight: '1px solid #000' }}>BONUS/STATUTORY BONUS</td>
              <td style={{ padding: '4px 8px', borderRight: '2px solid #000' }}>{salary.bonus}</td>
              <td style={{ padding: '4px 8px', borderRight: '1px solid #000' }}>INCENTIVE</td>
              <td style={{ padding: '4px 8px', borderRight: '2px solid #000' }}>{salary.incentive}</td>
              <td style={{ padding: '4px 8px', borderRight: '1px solid #000' }}>PF</td>
              <td style={{ padding: '4px 8px' }}>{salary.pf_deduction}</td>
            </tr>
            {/* Row 4 */}
            <tr style={{ borderBottom: '1px solid #000' }}>
              <td style={{ padding: '4px 8px', borderRight: '1px solid #000' }}>PF</td>
              <td style={{ padding: '4px 8px', borderRight: '2px solid #000' }}>{salary.pf_earnings}</td>
              <td style={{ padding: '4px 8px', borderRight: '1px solid #000' }}>REIMBURSEMENT</td>
              <td style={{ padding: '4px 8px', borderRight: '2px solid #000' }}>{salary.reimbursement}</td>
              <td colSpan="2"></td>
            </tr>
            {/* Row 5 */}
            <tr style={{ borderBottom: '1px solid #000' }}>
              <td style={{ padding: '4px 8px', borderRight: '1px solid #000' }}>FLEXIBLE BENEFIT</td>
              <td style={{ padding: '4px 8px', borderRight: '2px solid #000' }}>{salary.flexible_benefit}</td>
              <td colSpan="2" style={{ borderRight: '2px solid #000' }}></td>
              <td style={{ padding: '4px 8px', borderRight: '1px solid #000' }}>PROFESSIONAL TAX</td>
              <td style={{ padding: '4px 8px' }}>{salary.professional_tax_deduction}</td>
            </tr>
            {/* Row 6 */}
            <tr style={{ borderBottom: '2px solid #000' }}>
              <td style={{ padding: '4px 8px', borderRight: '1px solid #000' }}>PROFESSIONAL TAX</td>
              <td style={{ padding: '4px 8px', borderRight: '2px solid #000' }}>{salary.professional_tax_earnings}</td>
              <td colSpan="2" style={{ borderRight: '2px solid #000' }}></td>
              <td colSpan="2"></td>
            </tr>
            
            {/* Totals Row */}
            <tr style={{ borderBottom: '1px solid #000', fontWeight: 'bold' }}>
              <td style={{ padding: '4px 8px', borderRight: '1px solid #000' }}>TOTAL FIXED PAY....(A)</td>
              <td style={{ padding: '4px 8px', borderRight: '2px solid #000' }}>{totalEarnings}</td>
              <td style={{ padding: '4px 8px', borderRight: '1px solid #000' }}>TOTAL....(C)</td>
              <td style={{ padding: '4px 8px', borderRight: '2px solid #000' }}>{totalMisc}</td>
              <td style={{ padding: '4px 8px', borderRight: '1px solid #000' }}>DEDUCTIONS....(D)</td>
              <td style={{ padding: '4px 8px' }}>{totalDeductions}</td>
            </tr>
            
            {/* Additional Benefits & Net Pay */}
            <tr style={{ borderBottom: '1px solid #000', fontWeight: 'bold' }}>
              <td style={{ padding: '4px 8px', borderRight: '1px solid #000' }}>ADDITIONAL BENEFITS....(B)</td>
              <td style={{ padding: '4px 8px', borderRight: '2px solid #000' }}>{additionalBenefits}</td>
              <td colSpan="4" rowSpan="2" style={{ textAlign: 'center', padding: '15px' }}>
                {netPayWords}
              </td>
            </tr>
            <tr style={{ fontWeight: 'bold' }}>
              <td style={{ padding: '4px 8px', borderRight: '1px solid #000' }}>NET PAY....(A+B+C-D)</td>
              <td style={{ padding: '4px 8px', borderRight: '2px solid #000' }}>{netPay}</td>
            </tr>
          </tbody>
        </table>
        
        {/* Footer Note */}
        <div style={{ backgroundColor: '#90d1df', padding: '4px 8px', fontSize: '12px', fontWeight: 'bold' }}>
          Note : Computer generated payslip doesn't require signature
        </div>
      </div>
      
      {/* CSS to handle print mode to remove padding/margins and buttons */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .payslip-container, .payslip-container * {
            visibility: visible;
          }
          .payslip-container {
            position: absolute;
            left: 0;
            top: 0;
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            border: 2px solid #000 !important;
          }
        }
      `}</style>
    </Container>
  );
};

export default Payslip;
