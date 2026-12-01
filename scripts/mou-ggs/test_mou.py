"""Verify the printed MOU leaves payroll amounts for handwriting."""
import unittest
from pathlib import Path

from pypdf import PdfReader


class MouPayrollTest(unittest.TestCase):
    def test_payroll_amounts_are_blank(self):
        pdf = Path(__file__).resolve().parents[2] / 'public/downloads/mou-ggs-a4.pdf'
        reader = PdfReader(pdf)
        text = '\n'.join(page.extract_text() for page in reader.pages)
        payroll = text.split('Ketentuan gaji Admin adalah sebagai berikut:', 1)[1].split('PASAL 6', 1)[0]
        for label, blank in [('Gaji pokok', 'Rp ____________________'),
                             ('Uang insentif', 'Rp ____________________'),
                             ('Uang makan', 'Rp ______________ per hari (masuk kerja)')]:
            with self.subTest(label=label):
                self.assertIn(f'{label}\n:\n{blank}', payroll)
        for old_amount in ('Rp1.300.000', 'Rp200.000', 'Rp25.000'):
            self.assertNotIn(old_amount, payroll)
        self.assertEqual(len(reader.pages), 4)

    def test_employee_is_called_karyawan_not_kapster(self):
        pdf = Path(__file__).resolve().parents[2] / 'public/downloads/mou-ggs-a4.pdf'
        text = '\n'.join(page.extract_text() for page in PdfReader(pdf).pages).lower()
        self.assertNotIn('kapster', text)
        self.assertIn('penghasilan karyawan menggunakan sistem bagi hasil', text)
        self.assertIn('karyawan', text)


if __name__ == '__main__':
    unittest.main()