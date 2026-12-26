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
using System.Globalization;
using System.Windows.Media;
using System.Windows.Media.Imaging;
using System.Windows.Navigation;
using System.Windows.Shapes;

namespace var7_2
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
            string style = StyleBox.Text;
            string colorStr = ColorBox.Text;
            if (style == "" || colorStr == "")
            {
                MessageBox.Show("Выберите шрифт текста и цвет фона");
                return;
            }
            FontFamily font = new FontFamily(style);
            button.FontFamily = font;
            Text.FontFamily = font;
            StyleText.FontFamily = font;
            ColorText.FontFamily = font;

            switch (colorStr)
            {
                case "Белый": { MainGrid.Background = new SolidColorBrush(Colors.White); break; }
                case "Синий": { MainGrid.Background = new SolidColorBrush(Colors.Blue); break; }
                case "Зеленый": { MainGrid.Background = new SolidColorBrush(Colors.Green); break; }
                case "Красный": { MainGrid.Background = new SolidColorBrush(Colors.Red); break; }
                case "Желтый": { MainGrid.Background = new SolidColorBrush(Colors.Yellow); break; }
                default: { MessageBox.Show("Неизвестный цвет"); break; }

            }


        }
        
           
    }
}

