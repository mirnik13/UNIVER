using System;
using System.Collections.Generic;
using System.Collections.ObjectModel;
using System.Linq;
using System.IO;
using System.Text;
using System.Text.Json;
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

namespace var7_3
{
    /// <summary>
    /// Логика взаимодействия для MainWindow.xaml
    /// </summary>
    public partial class MainWindow : Window
    {
        private ObservableCollection<Lesson> Lessons = new ObservableCollection<Lesson>();
        private const string FileName = "schedule.json";

        public MainWindow()
        {
            InitializeComponent();
            LessonsGrid.ItemsSource = Lessons;
            LoadLessons();
        }

        private void AddLesson_Click(object sender, RoutedEventArgs e)
        {
            if (DayBox.Text == "" || SubjectBox.Text == "" || LecturerBox.Text == "" ||
                ClassroomBox.Text == "" || TimeBox.Text == "" || TypeBox.Text == "")
            {
                MessageBox.Show("Заполните все поля!");
                return;
            }

            var lesson = new Lesson
            {
                DayOfWeek = DayBox.Text,
                Subject = SubjectBox.Text,
                Lecturer = LecturerBox.Text,
                Classroom = ClassroomBox.Text,
                Time = TimeBox.Text,
                Type = TypeBox.Text
            };

            Lessons.Add(lesson);
            SaveLessons();
        }

        private void Delete_Click(object sender, RoutedEventArgs e)
        {
            if (LessonsGrid.SelectedItem is Lesson selected)
            {
                Lessons.Remove(selected);
                SaveLessons();
            }
        }

        private void Save_Click(object sender, RoutedEventArgs e)
        {
            SaveLessons();
            MessageBox.Show("Сохранено в JSON.");
        }

        private void Filter_Click(object sender, RoutedEventArgs e)
        {
            string selectedType = (FilterTypeBox.SelectedItem as ComboBoxItem)?.Content.ToString();
            if (selectedType == "Все")
            {
                LessonsGrid.ItemsSource = Lessons;
            }
            else
            {
                LessonsGrid.ItemsSource = Lessons.Where(l => l.Type == selectedType).ToList();
            }
        }

        private void ResetFilter_Click(object sender, RoutedEventArgs e)
        {
            LessonsGrid.ItemsSource = Lessons;
            FilterTypeBox.SelectedIndex = 0;
        }

        private void SaveLessons()
        {
            try
            {
                var json = JsonSerializer.Serialize(Lessons);
                File.WriteAllText(FileName, json);
            }
            catch (Exception ex)
            {
                MessageBox.Show($"Ошибка при сохранении: {ex.Message}");
            }
        }

        private void LoadLessons()
        {
            if (File.Exists(FileName))
            {
                try
                {
                    var json = File.ReadAllText(FileName);
                    var loadedLessons = JsonSerializer.Deserialize<ObservableCollection<Lesson>>(json);
                    if (loadedLessons != null)
                    {
                        Lessons = loadedLessons;
                        LessonsGrid.ItemsSource = Lessons;
                    }
                }
                catch (Exception ex)
                {
                    MessageBox.Show($"Ошибка при загрузке: {ex.Message}");
                }
            }
        }
    }
}
