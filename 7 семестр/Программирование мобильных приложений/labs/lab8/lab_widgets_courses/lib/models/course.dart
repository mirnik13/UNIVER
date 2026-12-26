class Course {
  final String title;
  final String price;
  final String discount;
  final String rating;
  final String imageUrl;
  final String description;
  final String classesCount;
  final String projectsCount;

  Course({
    required this.title,
    required this.price,
    required this.discount,
    required this.rating,
    required this.imageUrl,
    required this.description,
    required this.classesCount,
    required this.projectsCount,
  });
}

// 3 курса для демонстрации минимум 3 переходов
final List<Course> demoCourses = [
  Course(
    title: 'Graphic Essentials',
    price: '\$89.99',
    discount: 'With 20% Off',
    rating: '4.9',
    imageUrl:
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500',
    description:
        'Освойте векторную графику, типографику и брендинг с нуля до профессионального уровня.',
    classesCount: '36 Class',
    projectsCount: '8 Projects',
  ),
  Course(
    title: 'Design for Beginner',
    price: '\$49.49',
    discount: 'With 50% Off',
    rating: '4.8',
    imageUrl:
        'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=600',
    description:
        'Вводный курс по UI/UX дизайну, проектированию мобильных интерфейсов и веб-страниц.',
    classesCount: '48 Class',
    projectsCount: '12 Projects',
  ),
  Course(
    title: 'Creative Portfolio',
    price: '\$75.00',
    discount: 'With 30% Off',
    rating: '4.7',
    imageUrl:
        'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=500',
    description:
        'Научитесь оформлять свои кейсы, собирать кликабельные прототипы и презентовать себя заказчикам.',
    classesCount: '24 Class',
    projectsCount: '5 Projects',
  ),
];
