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

namespace var9_2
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

        private void NewHB(object sender, SelectionChangedEventArgs e)
        {



            if (DateHB.SelectedDate is DateTime birthDate) {
                int age = DateTime.Now.Year - birthDate.Year;
                if (DateTime.Now < birthDate.AddYears(age))
                {
                    age--;
                }
                Age.Text = $"{age}";


                if (birthDate.Day == DateTime.Now.Day && birthDate.Month == DateTime.Now.Month)
                {
                    HB.Text = "Поздравляем с днем рождения!";
                }
                else
                {
                    HB.Text = "";

                }
            }
            else
            {
                Age.Text = "";
                HB.Text = "";


            }
        }
    
    }
}
