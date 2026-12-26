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

namespace var3_3
{
    /// <summary>
    /// Логика взаимодействия для MainWindow.xaml
    /// </summary>
    public partial class MainWindow : Window
    {
        private ObservableCollection<Tovary> tovaries;

        public MainWindow()
        {
            InitializeComponent();
            tovaries = new ObservableCollection<Tovary>(TovaryServes.LoadTovary());
            TovaryGrid.ItemsSource = tovaries;
        }

        private void SaveButton_Click(object sender, RoutedEventArgs e)
        {
            TovaryServes.SaveTovary(tovaries);
            MessageBox.Show("Сохранено в файл JSON");

        }

        private void AddButton_Click(object sender, RoutedEventArgs e)
        {
            if(TitleBox.Text == "" || QuantityBox.Text == "" || PriceBox.Text == "" || !int.TryParse(QuantityBox.Text, out int quantity) || !double.TryParse(PriceBox.Text, out double price))
            {
                MessageBox.Show("Введите корректные данные для добавления");
                return;
            }
            Tovary tovar = new Tovary
            {
                Id = tovaries.Any() ? tovaries.Max(t => t.Id) + 1 : 1,
                Quantity = quantity,
                Price = price,
                Title = TitleBox.Text
            };
            tovaries.Add(tovar);
            TitleBox.Text = "";
            QuantityBox.Text = "";
            PriceBox.Text = "";
        }


        private void DeleteButton_Click(object sender, RoutedEventArgs e)
        {
            if(TovaryGrid.SelectedItem is Tovary selectedTovary)
            {
                tovaries.Remove(selectedTovary);
            }
        }

        private void UpgradeButton_Click(object sender, RoutedEventArgs e)
        {
            if (TovaryGrid.SelectedItem is Tovary selectedTovary)
            {
                if (TitleBox.Text == "" || QuantityBox.Text == "" || PriceBox.Text == "" || !int.TryParse(QuantityBox.Text, out int quantity) || !double.TryParse(PriceBox.Text, out double price))
                {
                    MessageBox.Show("Введите корректные данные для изменения");
                    return;
                }

                selectedTovary.Title = TitleBox.Text;
                selectedTovary.Quantity = quantity;
                selectedTovary.Price = price;

                TitleBox.Text = "";
                QuantityBox.Text = "";
                PriceBox.Text = "";
            }
        }

        private void FiltrButton_Click(object sender, RoutedEventArgs e)
        {
            string titleFilter = TitleBoxForFiltr.Text?.Trim();
            bool hasTitle = !string.IsNullOrWhiteSpace(titleFilter);
            bool hasQuantity = int.TryParse(QuantityBoxForFiltr.Text, out int quantity);

            var filtered = tovaries.Where(product =>
                (!hasTitle || product.Title.IndexOf(titleFilter, StringComparison.OrdinalIgnoreCase) >= 0) &&
                (!hasQuantity || product.Quantity == quantity)
            ).ToList();

            TovaryGrid.ItemsSource = new ObservableCollection<Tovary>(filtered);
        }


        private void NoFiltrButton_Click(object sender, RoutedEventArgs e)
        {
            TitleBoxForFiltr.Text = "";
            QuantityBoxForFiltr.Text = "";
            TovaryGrid.ItemsSource = tovaries;
        }
    }
}
