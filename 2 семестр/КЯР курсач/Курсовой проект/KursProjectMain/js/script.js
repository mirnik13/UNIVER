document.addEventListener("DOMContentLoaded", function() {

    var xhttp = new XMLHttpRequest();
    xhttp.onreadystatechange = function() {
        if (this.readyState == 4 && this.status == 200) {

            var xmlDoc = this.responseXML;
            var sections = xmlDoc.getElementsByTagName("section");

            for (var i = 0; i < sections.length; i++) {
                var section = sections[i];
                var sectionId = section.getAttribute("id");
                var header = section.getElementsByTagName("header")[0].textContent;
                var content = section.getElementsByTagName("content")[0];
                var paragraph = content.getElementsByTagName("paragraph")[0].textContent;
                var listItems = content.getElementsByTagName("item");
                var list = "";

                for (var j = 0; j < listItems.length; j++) {
                    list += "<li>" + listItems[j].textContent + "</li>";
                }

                var sectionDiv = document.getElementById(sectionId);
                sectionDiv.querySelector(".container__header").textContent = header;
                sectionDiv.querySelector(".container__info__text").innerHTML = "<p>" + paragraph + "</p><ul>" + list + "</ul>";
            }
        }
    };
    xhttp.open("GET", "data.xml", true);
    xhttp.send();
});
document.addEventListener("DOMContentLoaded", function() {

    var xhttp = new XMLHttpRequest();
    xhttp.onreadystatechange = function() {
        if (this.readyState == 4 && this.status == 200) {

            var xmlDoc = this.responseXML;
            var sections = xmlDoc.getElementsByTagName("section");
    
            for (var i = 0; i < sections.length; i++) {
                var section = sections[i];
                var sectionId = section.getAttribute("id");
                var header = section.getElementsByTagName("header")[0].textContent;
                var content = section.getElementsByTagName("content")[0];
                var paragraph = content.getElementsByTagName("paragraph")[0].textContent;
                var listItems = content.getElementsByTagName("item");
                var list = "";

                for (var j = 0; j < listItems.length; j++) {
                    list += "<li>" + listItems[j].textContent + "</li>";
                }
  
                var sectionDiv = document.getElementById(sectionId);
                sectionDiv.querySelector(".container__header").textContent = header;
                sectionDiv.querySelector(".container__info__text").innerHTML = "<p>" + paragraph + "</p><ul>" + list + "</ul>";
            }
        }
    };
    xhttp.open("GET", "data.xml", true);
    xhttp.send();
});
