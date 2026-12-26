using System;
using System.Collections.Generic;
using System.Diagnostics.Eventing.Reader;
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

namespace var8_2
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
        public MainWindow(TextBox numberBox, TextBlock textBlock, bool contentLoaded)
        {
            NumberBox = numberBox;
            TextBlock = textBlock;
            _contentLoaded = contentLoaded;
        }

        private void Button_Click(object sender, RoutedEventArgs e)
        {
            if (!int.TryParse(NumberBox.Text, out int number))
            {
                MessageBox.Show("Введите корректное целое число");
                return;
            }

            if (number % 2 == 0)
            {
                TextBlock.Text += $"{number} - четное";
            }
            else
            {
                TextBlock.Text += $"{number} - нечетное число\n";

            }
            

            
            
        }
    }
}
