using System;
using System.Collections.Generic;
using System.Collections.ObjectModel;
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

namespace var9_3
{
    /// <summary>
    /// Логика взаимодействия для MainWindow.xaml
    /// </summary>
    public partial class MainWindow : Window
    {
        private ObservableCollection<Trainings> Training;

        public MainWindow()
        {
            
            InitializeComponent();
            Training = new ObservableCollection<Trainings>(Helper.LoadTrainings());
            TrainingGrid.ItemsSource = Training;
        }

        private void Button_Add(object sender, RoutedEventArgs e)
        {
            if (string.IsNullOrWhiteSpace(TitleBox.Text) || string.IsNullOrWhiteSpace(DateBox.Text) || string.IsNullOrWhiteSpace(DurationBox.Text)) {
                MessageBox.Show("Введите все необходимые данные");
                return;
            }

            var training = new Trainings
            {
                Id = Training.Any() ? Training.Max(tr => tr.Id) + 1 : 1,
                Title = TitleBox.Text,
                Date = DateBox.Text,
                Duration = DurationBox.Text
            };

            Training.Add(training);
            ClearInputs();
        }

        private void ClearInputs()
        {
            TitleBox.Text = string.Empty;
            DateBox.Text = string.Empty;
            DurationBox.Text = string.Empty;
        }

        private void Button_Delete(object sender, RoutedEventArgs e)
        {
            if(TrainingGrid.SelectedItem is Trainings selectedTrainings)
            {
                Training.Remove(selectedTrainings);
            }
        }

        private void Button_Save(object sender, RoutedEventArgs e)
        {
            Helper.SaveTrainings(Training);
            MessageBox.Show("Сохранено");
        }
    }
}
