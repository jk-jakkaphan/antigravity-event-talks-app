from flask import Flask, render_template, jsonify
import feedparser

app = Flask(__name__)
FEED_URL = "https://docs.cloud.google.com/feeds/bigquery-release-notes.xml"

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/api/notes")
def api_notes():
    feed = feedparser.parse(FEED_URL)
    entries = []
    for entry in feed.entries:
        content = ""
        if 'content' in entry:
            content = entry.content[0].value
        elif 'summary' in entry:
            content = entry.summary
            
        entries.append({
            "title": entry.title,
            "link": entry.link,
            "published": entry.get("updated", ""),
            "content": content
        })
    return jsonify(entries)

if __name__ == "__main__":
    app.run(debug=True, port=8080)
