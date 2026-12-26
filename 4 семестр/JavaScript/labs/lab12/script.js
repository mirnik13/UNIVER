// Div class definition
class Div {
    constructor(width = 100, height = 100, color = '#ff0000') {
        this.width = width;
        this.height = height;
        this.color = color;
        this.x = 0;
        this.y = 0;
        this.element = null;
        
        // Create the actual DOM element
        this.createElement();
    }
    
    // Create the DOM element
    createElement() {
        this.element = document.createElement('div');
        this.element.style.width = `${this.width}px`;
        this.element.style.height = `${this.height}px`;
        this.element.style.backgroundColor = this.color;
        this.element.style.position = 'relative';
        this.element.style.left = `${this.x}px`;
        this.element.style.top = `${this.y}px`;
        this.element.style.display = 'inline-block';
        this.element.style.margin = '5px';
        this.element.style.border = '1px solid black';
    }
    
    // Method to set width
    setWidth(width) {
        this.width = width;
        if (this.element) {
            this.element.style.width = `${this.width}px`;
        }
    }
    
    // Method to set height
    setHeight(height) {
        this.height = height;
        if (this.element) {
            this.element.style.height = `${this.height}px`;
        }
    }
    
    // Method to set coordinates
    setCoordinates(x, y) {
        this.x = x;
        this.y = y;
        if (this.element) {
            this.element.style.left = `${this.x}px`;
            this.element.style.top = `${this.y}px`;
        }
    }
    
    // Method to set color
    setColor(color) {
        this.color = color;
        if (this.element) {
            this.element.style.backgroundColor = this.color;
        }
    }
    
    // Method to add the div to a container
    appendTo(container) {
        if (this.element && container) {
            container.appendChild(this.element);
        }
    }
}

// SmallDiv class that inherits from Div
class SmallDiv extends Div {
    constructor(width = 100, height = 100, color = '#0000ff') {
        // Ensure width and height don't exceed 200px
        const validWidth = Math.min(width, 200);
        const validHeight = Math.min(height, 200);
        
        super(validWidth, validHeight, color);
        
        // Add opacity property
        this.opacity = 1;
        this.updateOpacity();
    }
    
    // Override setWidth to ensure it doesn't exceed 200px
    setWidth(width) {
        const validWidth = Math.min(width, 200);
        super.setWidth(validWidth);
    }
    
    // Override setHeight to ensure it doesn't exceed 200px
    setHeight(height) {
        const validHeight = Math.min(height, 200);
        super.setHeight(validHeight);
    }
    
    // Method to set opacity
    setOpacity(opacity) {
        this.opacity = opacity;
        this.updateOpacity();
    }
    
    // Helper method to update opacity in the element
    updateOpacity() {
        if (this.element) {
            this.element.style.opacity = this.opacity;
        }
    }
    
    // Override setColor to include opacity
    setColor(color) {
        super.setColor(color);
        this.updateOpacity();
    }
}

// Create instances of Div and SmallDiv
let divs = [];
let smallDivs = [];

// Initialize when the DOM is fully loaded
document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('divContainer');
    
    // Create 2 instances of Div
    for (let i = 0; i < 2; i++) {
        const div = new Div(100, 100, i === 0 ? '#ff0000' : '#00ff00');
        div.setCoordinates(i * 20, i * 20);
        div.appendTo(container);
        divs.push(div);
    }
    
    // Create 2 instances of SmallDiv
    for (let i = 0; i < 2; i++) {
        const smallDiv = new SmallDiv(100, 100, i === 0 ? '#0000ff' : '#ff00ff');
        smallDiv.setCoordinates(i * 20, i * 20);
        smallDiv.appendTo(container);
        smallDivs.push(smallDiv);
    }
});

// Control functions for regular Div
function updateDivWidth() {
    const width = parseInt(document.getElementById('divWidth').value);
    divs.forEach(div => div.setWidth(width));
}

function updateDivHeight() {
    const height = parseInt(document.getElementById('divHeight').value);
    divs.forEach(div => div.setHeight(height));
}

function updateDivPosition() {
    const x = parseInt(document.getElementById('divX').value);
    const y = parseInt(document.getElementById('divY').value);
    divs.forEach(div => div.setCoordinates(x, y));
}

function updateDivColor() {
    const color = document.getElementById('divColor').value;
    divs.forEach(div => div.setColor(color));
}

// Control functions for SmallDiv
function updateSmallDivWidth() {
    const width = parseInt(document.getElementById('smallDivWidth').value);
    smallDivs.forEach(div => div.setWidth(width));
}

function updateSmallDivHeight() {
    const height = parseInt(document.getElementById('smallDivHeight').value);
    smallDivs.forEach(div => div.setHeight(height));
}

function updateSmallDivPosition() {
    const x = parseInt(document.getElementById('smallDivX').value);
    const y = parseInt(document.getElementById('smallDivY').value);
    smallDivs.forEach(div => div.setCoordinates(x, y));
}

function updateSmallDivColor() {
    const color = document.getElementById('smallDivColor').value;
    smallDivs.forEach(div => div.setColor(color));
}

function updateSmallDivOpacity() {
    const opacity = parseFloat(document.getElementById('smallDivOpacity').value);
    smallDivs.forEach(div => div.setOpacity(opacity));
}
