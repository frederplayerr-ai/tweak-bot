require("dotenv").config();
const axios = require("axios");
const { 
    Client, 
    GatewayIntentBits, 
    EmbedBuilder 
} = require("discord.js");

const SELLER_KEY = process.env.SELLER_KEY;
const API = "https://keyauth.win/api/seller/";

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.DirectMessages
    ]
});

// 🔧 Seller API Helper
async function api(endpoint) {
    const res = await axios.get(endpoint);
    return res.data;
}

// 🔑 Key erstellen
async function createKey(days) {
    const url = `${API}?sellerkey=${SELLER_KEY}&type=add&expiry=${days}&mask=******-******-******-******-******-******&level=1&amount=1&format=text`;
    const res = await api(url);
    return res.trim();
}

// 🔍 Key prüfen
async function checkKey(key) {
    const url = `${API}?sellerkey=${SELLER_KEY}&type=info&key=${key}&format=json`;
    return await api(url);
}

// 🔄 Key resetten
async function resetKey(key) {
    const url = `${API}?sellerkey=${SELLER_KEY}&type=reset&key=${key}&format=json`;
    return await api(url);
}

// 📜 Key-Liste
async function listKeys() {
    const url = `${API}?sellerkey=${SELLER_KEY}&type=fetchallkeys&format=json`;
    const res = await api(url);
    return res.keys;
}

// 📌 Embed Template
function instructionsEmbed(key) {
    return new EmbedBuilder()
        .setTitle("📌 Anleitung – Tweaks Installation & Nutzung")
        .setColor("#FFFFFF") // Weißer Rand
        .setDescription(
`🔧 **Voraussetzungen**

Bevor du die Tweaks nutzen kannst, musst du .NET Runtime installieren und Anti Virus ausmachen!

👉 **Download .NET Runtime:**  
https://aka.ms/dotnet-core-applaunch?missing_runtime=true&arch=x64&rid=win-x64&os=win10&apphost_version=10.0.1

Bitte installieren und den PC nicht neu starten, außer Windows verlangt es.

**Tweaker Download:**  
https://workupload.com/file/ruk9up7rzZU

---

▶️ **Programm starten**

- Nach der Installation die bereitgestellte .exe Datei ausführen  
- Programm als Administrator starten (sehr wichtig)

---

🔐 **Anmeldung**

- Im Menü die Taste **2** drücken  
- Deinen AuthKey eingeben:

**🔑 ${key}**

- Mit Enter bestätigen  
- Wenn der Key korrekt ist, wirst du erfolgreich eingeloggt

---

🚀 **Tweaks anwenden**

- Nach dem Login die Taste **A** drücken  
- Das Tool optimiert automatisch alle Einstellungen  
- Warten, bis der Vorgang abgeschlossen ist  
- ⚠️ Währenddessen nichts schließen oder unterbrechen

---

✅ **Fertig**

Nach Abschluss sind alle Tweaks aktiv.  
Ein Neustart des PCs wird empfohlen, um das beste Ergebnis zu erzielen.`
        )
        .setFooter({ text: "LEUZ TWEAKER – Premium Optimization" });
}

client.once("clientReady", () => {
    console.log(`✅ Bot online als ${client.user.tag}`);
});

client.on("messageCreate", async (message) => {
    if (message.author.bot) return;
    if (!message.guild) return;

    const args = message.content.split(" ");

    // !done @user
    if (message.content.startsWith("!done")) {
        if (!message.member.roles.cache.has(process.env.SUPPORT_ROLE_ID))
            return message.reply("❌ Keine Berechtigung.");

        const targetUser = message.mentions.users.first();
        if (!targetUser) return message.reply("❌ Nutzung: !done @user");

        try {
            const key = await createKey(1);

            await targetUser.send({ embeds: [instructionsEmbed(key)] });

            await message.guild.members.cache
                .get(targetUser.id)
                .roles.add(process.env.CUSTOMER_ROLE_ID);

            message.reply(`✅ Key gesendet an ${targetUser.tag}`);
        } catch (err) {
            message.reply(`❌ Fehler: ${err.message}`);
        }
    }

    // !check <key>
    if (message.content.startsWith("!check")) {
        const key = args[1];
        if (!key) return message.reply("❌ Nutzung: !check <key>");

        try {
            const info = await checkKey(key);

            if (!info.success)
                return message.reply(`❌ Ungültig: ${info.message}`);

            message.reply(
                `🔍 **Key-Status**  
✔ Gültig  
📅 Expires: ${info.expires}  
👤 User: ${info.username || "nicht aktiviert"}`
            );
        } catch (err) {
            message.reply(`❌ Fehler: ${err.message}`);
        }
    }

    // !reset <key>
    if (message.content.startsWith("!reset")) {
        const key = args[1];
        if (!key) return message.reply("❌ Nutzung: !reset <key>");

        try {
            const res = await resetKey(key);
            if (!res.success) return message.reply(`❌ Fehler: ${res.message}`);

            message.reply(`🔄 Key zurückgesetzt.`);
        } catch (err) {
            message.reply(`❌ Fehler: ${err.message}`);
        }
    }

    // !keys
    if (message.content.startsWith("!keys")) {
        try {
            const keys = await listKeys();
            const formatted = keys
                .slice(0, 20)
                .map(k => `🔑 ${k.key} | Expires: ${k.expires}`)
                .join("\n");

            message.reply(`📜 **Key-Liste (max 20)**\n${formatted}`);
        } catch (err) {
            message.reply(`❌ Fehler: ${err.message}`);
        }
    }
});

client.login(process.env.DISCORD_TOKEN);


