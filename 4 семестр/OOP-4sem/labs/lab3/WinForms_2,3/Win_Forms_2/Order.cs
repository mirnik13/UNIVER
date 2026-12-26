using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace WinForms
{
    public class Order
    {
        [Required(AllowEmptyStrings = false, ErrorMessage = "Пожалуйста, выберите тип вычислительной техники!")]
        public string ComputerType { get; }
        [Required(AllowEmptyStrings = false, ErrorMessage = "Пожалуйста, выберите процессор из предложенного списка!")]
        public string Processor { get; }

        [Required(AllowEmptyStrings = false, ErrorMessage = "Пожалуйста,выберите видеокарту из предложенного списка!")]
        public string VideoCard { get; }

        [Required(AllowEmptyStrings = false)]
        public string RAMType { get; }

        [Required(AllowEmptyStrings = false)]
        public int RAMSize { get; }

        [Required(AllowEmptyStrings = false)]
        public string HardDiskType { get; }

        [Required(AllowEmptyStrings = false)]
        public int HardDiskSize { get; }

        [Required(AllowEmptyStrings = false)]
        public bool isHasDiscreteVideoCard { get; }


        [RegularExpression(@"^\+375\d{9}$", ErrorMessage = "Неправильный формат номера телефона.")]
        [Required(ErrorMessage = "Поле 'Ваш номер телефона' обязательно для заполнения.")]
        public string Phone {  get; }

        [Required(ErrorMessage = "Поле 'Как к вам обращаться?' обязательно для заполнения.")]
        [StringLength(50, MinimumLength = 2, ErrorMessage = "Длина поля 'Name' должна быть от 2 до 50 символов.")]
        public string Name { get; }


        public Order(string computerType, string processor, string video, string ramType,
            int ramSize, string hardDiskType,int hardDiskSize, bool isHasDiscrete, string name, string phone)
        {
            ComputerType = computerType;
            Processor = processor;
            VideoCard = video;
            RAMType = ramType;
            RAMSize = ramSize;
            HardDiskType = hardDiskType;
            HardDiskSize = hardDiskSize;
            isHasDiscreteVideoCard = isHasDiscrete;
            Name = name;
            Phone = phone;
        }

        public decimal CalculateOrderCost()
        {
            decimal baseCost = 1000; 
            if (ComputerType == "Рабочая станция")
            {
                baseCost += 200; 
            }
            else if (ComputerType == "Сервер")
            {
                baseCost += 300;
            }

            switch (Processor)
            {
                case "Intel":
                    baseCost += 150;
                    break;
                case "AMD":
                    baseCost += 120;
                    break;
            }

            if (isHasDiscreteVideoCard)
            {
                baseCost += 250;
            }


            return baseCost;
        }

        public override string ToString()
        {
            return $"Тип компьютера: {ComputerType} , процессор: {Processor} , видеокарта: {VideoCard}," +
                 $"тип оперативной памяти: {RAMType} , количество оперативной памяти {RAMSize}, тип жёсткого диска: {HardDiskSize}," +
                 $"размер жёсткого диска: {HardDiskSize}, наличие дискретной карты: {isHasDiscreteVideoCard}," +
                 $"стоимость : {CalculateOrderCost()}" + $"\n Заказчик : {Name} - {Phone}";


        }

    }

}
