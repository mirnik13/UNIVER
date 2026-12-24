<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
<xsl:template match="body">
    <html>
    <head>
        <title>My first template rule</title>
    </head>
    <body>
    <h2>Магазин</h2>
    <table border="1">
        <tr bgcolor="red">
            <th>name</th>
            <th>type</th>
            <th>model</th>
            <th>cost</th>
        </tr>
        <xsl:for-each select="product">
        <xsl:sort select="name"/>
            <tr>
                <td  bgcolor = "green"><xsl:value-of select="name"/></td>
                <td><xsl:value-of select="type"/></td>
                <td><xsl:value-of select="model"/></td>
                <td><xsl:value-of select="cost"/></td>
            </tr>
        </xsl:for-each>
    </table>
    </body>
    </html>
</xsl:template>
</xsl:stylesheet>
