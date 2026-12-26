using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Win_Forms
{
    [AttributeUsage(AttributeTargets.Property | AttributeTargets.Field | AttributeTargets.Parameter, AllowMultiple = false)]
    public class GreaterThanAttribute : ValidationAttribute
    {
        private readonly int threshold;

        public GreaterThanAttribute(int threshold)
        {
            this.threshold = threshold;
        }

        protected override ValidationResult IsValid(object value, ValidationContext validationContext)
        {
            if (value is null)
            {
                return ValidationResult.Success;
            }

            if (value is int intValue && intValue > threshold)
            {
                return ValidationResult.Success;
            }

            return new ValidationResult($"Значение должно быть больше {threshold}.");
        }
    }

}