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

namespace var2_2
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

        private void Button_Click(object sender, RoutedEventArgs e)
        {
            if(!double.TryParse(OsnovaBox.Text, out double osnova) || !double.TryParse(StepenBox.Text, out double stepen))
            {
                ResultBox.Text = "";
                MessageBox.Show("Введите корректные числа для основания и степени");
                return;
            }

            double result = Math.Pow(osnova, stepen);
            ResultBox.Text = $"Результат: { result.ToString()}";
        }
    }
}
