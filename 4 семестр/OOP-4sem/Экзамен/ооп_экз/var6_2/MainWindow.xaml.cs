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

namespace var6_2
{
    /// <summary>
    /// Логика взаимодействия для MainWindow.xaml
    /// </summary>
    public partial class MainWindow : Window
    {
        public MainWindow()
        {
            InitializeComponent();
            Operations.SelectedIndex = 0;
        }

        private void Button_Click(object sender, RoutedEventArgs e)
        {
            if (!double.TryParse(firstNumber.Text, out double first))
            {
                MessageBox.Show("Введите корректное первое число");
                return;
            }
            if (!double.TryParse(secondNumber.Text, out double second))
            {
                MessageBox.Show("Введите корректное второе число");
                return;
            }

            double result;
            var selectedItem = Operations.SelectedItem as ComboBoxItem;

            if (selectedItem == null)
            {
                MessageBox.Show("Выберите операцию");
                return;
            }

            string operation = selectedItem.Content.ToString();

            try
            {
                if (operation == "+")
                    result = first + second;
                else if (operation == "-")
                    result = first - second;
                else if (operation == "*")
                    result = first * second;
                else if (operation == "/") {
                    if (second == 0)
                        throw new DivideByZeroException();
                    result = first / second;
                }
                else
                    throw new InvalidOperationException("Операция не выбрана");
                

                Result.Text = $"Результат: {result}";
            }
            catch (Exception ex)
            {
                {
                    MessageBox.Show(ex.Message);
                }
            }
        }
    }
}
