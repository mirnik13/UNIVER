using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Data;
using System.Windows.Documents;
using System.Windows.Input;
using System.Windows.Media;
using System.Windows.Media.Imaging;
using System.Windows.Navigation;
using System.Windows.Shapes;

namespace var4_2
{
    /// <summary>
    /// Логика взаимодействия для MainWindow.xaml
    /// </summary>
    public partial class MainWindow : Window
    {
        public MainWindow()
        {
            InitializeComponent();
        }

        private void InFButton_Click(object sender, RoutedEventArgs e)
        {
            if(!decimal.TryParse(InCBox.Text, out decimal InC))
            {
                MessageBox.Show("Введите корректное десятичное число для перевода из C в F");
                return;
            }
            InC = InC * 9 / 5 + 32;
            OutFBox.Text = InC.ToString();
        }

        private void InCButton_Click(object sender, RoutedEventArgs e)
        {
            if (!decimal.TryParse(InFBox.Text, out decimal InF))
            {
                MessageBox.Show("Введите корректное десятичное число для перевода из F в C");
                return;
            }
            InF = (InF - 32) * 5 / 9;
            OutCBox.Text = InF.ToString();
        }
    }
}
