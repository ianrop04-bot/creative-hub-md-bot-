const { makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys');
const qrcode = require('qrcode-terminal');
const yts = require('yt-search'); // For searching YouTube
const ytdl = require('ytdl-core'); // For downloading audio
const fs = require('fs');
const path = require('path');
const fetch = require('node-fetch'); // Add for Deezer API calls
console.log('🚀 Starting WhatsApp Bot on Lunes.host...');
async function startBot() {
    console.log('Step 1: Creating bot...');
    
    try {
        // On Lunes.host, we can't use filesystem, so we need to handle auth differently
        const authFolder = './auth_info';
        
        // Get authentication - useMultiFileAuthState might fail on browser environment
        const { state, saveCreds } = await useMultiFileAuthState(authFolder);
        
        // Get latest version
        const { version } = await fetchLatestBaileysVersion();
        
        // Create WhatsApp connection with more explicit options
        const sock = makeWASocket({
            version,
            printQRInTerminal: true,
            auth: state,
            browser: ['Ubuntu', 'Chrome', '20.0.04'],
            connectTimeoutMs: 60000,
            keepAliveIntervalMs: 25000,
        });
        
        // Save credentials when updated
        sock.ev.on('creds.update', saveCreds);
        
        // Handle connection updates
        sock.ev.on('connection.update', (update) => {
            const { connection, lastDisconnect, qr } = update;
            
            console.log('Connection status:', connection);
            
            // IMPORTANT: Generate QR code with pairing code
            if (qr) {
                console.log('\n' + '='.repeat(50));
                console.log('📱 WHATSAPP PAIRING CODE');
                console.log('='.repeat(50));
                
                // Generate and display QR code
                qrcode.generate(qr, { small: true });
                
                // Also display the pairing code in text format
                console.log('\n🔢 PAIRING CODE (if QR doesn\'t work):');
                console.log('The QR code contains the pairing information.');
                
                console.log('\n📱 How to scan:');
                console.log('1. Open WhatsApp on your phone');
                console.log('2. Tap 3 dots (⋮) → Linked Devices');
                console.log('3. Tap "Link a Device"');
                console.log('4. Scan the QR code above');
                console.log('='.repeat(50) + '\n');
            }
            
            if (connection === 'open') {
                console.log('✅ Connected to WhatsApp!');
                console.log('🤖 Bot is now online and ready!');
                
                // Send test message
                setTimeout(async () => {
                    try {
                        // Get the bot's own JID
                        const botJid = sock.user.id;
                        await sock.sendMessage(botJid, { 
                            text: 'CRΞΛTIVΞ HUB Bot started successfully on Linuxhost!\n\n' +
                                  'Commands:\n' +
                                  '• hi/hello - Greet the bot\n' +
                                  '• menu - Show menu\n' +
                                  '• ping - Check bot status'
                        });
                        console.log('✅ Test message sent to bot');
                    } catch (error) {
                        console.log('Note: Could not send test message');
                    }
                }, 2000);
            }
            
            if (connection === 'close') {
                const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
                console.log('⚠️ Disconnected. Reconnecting:', shouldReconnect);
                
                if (shouldReconnect) {
                    setTimeout(() => {
                        console.log('🔄 Attempting to reconnect...');
                        startBot();
                    }, 5000);
                }
            }
        });
        
        // Handle incoming messages
        sock.ev.on('messages.upsert', async (m) => {
            try {
                const msg = m.messages[0];
                
                if (!msg.message || msg.key.fromMe) return;
                
                const sender = msg.key.remoteJid;
                const text = msg.message.conversation || 
                            msg.message.extendedTextMessage?.text || 
                            msg.message.imageMessage?.caption || '';
                
                console.log(`📩 Message from ${sender}: ${text}`);
                
                // Simple commands
                const command = text.toLowerCase();
                
                if (command === '.hi' || command === '.hello' || command === '.hola') {
                    await sock.sendMessage(sender, { 
                        
                        text: '👋 Hello! I am a  CRΞΛTIVΞ HUB WhatsApp bot Assistant running on *Linux*!\n\nType ".menu" to see all commands.' 
                    });
                }
                
                else if (command === '.menu') {
                    await sock.sendMessage(sender, { 
                        react: {

            text: '📃', // Can use any emoji

            key: msg.key

        }
     }),
                        await sock.sendMessage(sender, {
                        image:{ url:'IMG-20251105-WA0047.jpg'},
                        caption: '🪄  ```CRΞΛTIVΞ HUB BOT```\n\n'+

'╭───({💫 *CRΞΛTIVΞ HUB* })────\n'+

'│\n'+
'╰───────────────────────\n'+

'╭─── *ABOUT CRΞΛTIVΞ HUB BOT*───╮\n'+

'│ - 👤 ```OWNERS```:  *Ian Rop*& *CRΞΛTIVΞ HUB*\n'+

'│- ```version``` : *23.8 v*\n'+

'│-  ```Botstatus``` : 🟢 *online 24/7*\n'+

'│- ```Prefix```: *[.]*\n'+
'│- ```Channel```:https://whatsapp.com/channel/0029Vb71mgIElaglZCU0je0x \n'+

'│-  ```BOT```:    *Friendly 👥*/n'+
'╰─────────────────────────—╯\n'+
'╭---------------------------------------------\n'+

'│\n'+

 '⚡ *CRΞΛTIVΞ HUB PANNEL BOT COMMANDS* ⚡\n'+

'──────────────────────\n'+

'- []ping ✓\n'+

'- []menu ✓\n'+

'- []alive ✓\n'+

'- []yts/song ✓\n'+

'- []profile ✓ \n'+
' -[]voice ✓ \n'+
'- []game✓ \n'+
'- []music/popular ✓\n'+
'- []kick ✓\n'+
 '- []add ✓\n'+
'- []jokes ✓ \n'+
 '- []hello ✓ \n'+
'- []tagall✓ \n'+
'- []quote ✓\n'+

'──────────────────────\n'+

'│\n'+

'│\n'+

'─│|||||||||│──────────────── \n'+

'> Powered by IanRop & CRΞΛTIVΞ HUB assistant \n'+

'╰─────────────────────\n',
                        
      quoted:msg

                        
                    });
                }
                // ULTIMATE WORKING VERSION

else if (command.startsWith('!music ')) {

    try {

        const songName = text.substring(7).trim();

        

        if (!songName) {

            await sock.sendMessage(sender, { text: 'Example: .music drake' });

            return;

        }

        

        // Use external API that actually works

        const apiUrl = `https://api.snaptube.pro/search?q=${encodeURIComponent(songName)}`;

        

        await sock.sendMessage(sender, {

            text: `🎧 *Getting: ${songName}*`,

            quoted: msg

        });

        

        // Fallback: Use your existing .song command logic

        // Copy the working code from your .song command

        

        // Since .song works, use same logic

        const searchResult = await yts(songName);

        if (!searchResult.videos.length) {

            await sock.sendMessage(sender, { text: '❌ No results' });

            return;

        }

        

        const video = searchResult.videos[0];

        

        // Use the SAME download code that works in .song command

        const tempDir = './temp_music';

        if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, true);

        

        const audioPath = `${tempDir}/${Date.now()}.mp3`;

        

        const stream = ytdl(video.videoId, { 

            filter: 'audioonly',

            quality: '140' // Try specific quality

        });

        

        stream.pipe(fs.createWriteStream(audioPath));

        

        await new Promise((resolve) => {

            stream.on('end', resolve);

            stream.on('error', () => resolve()); // Ignore errors

        });

        

        // Send

        await sock.sendMessage(sender, {

            audio: fs.readFileSync(audioPath),

            mimetype: 'audio/mpeg'

        });

        

        // Clean

        setTimeout(() => {

            try { fs.unlinkSync(audioPath); } catch(e) {}

        }, 5000);

        

    } catch (error) {

        await sock.sendMessage(sender, {

            text: 'Use command: .song [name] instead',

            quoted: msg

        });

    }

}
                else if (command=== '.me'){
                     await sock.sendMessage(sender, {

                text: '🏓 Pong!',

                quoted: {

                    key: {

                        remoteJid: sender,

                        fromMe: false,

                        id: quotedMsgId,

                        participant: quotedSender

                    },

                    message: { conversation: 'Quoted message' }

                }

            });

   }
else if (command.startsWith('.mp3 ')) {

    try {

        const query = text.substring(5).trim();

        

        if (!query) {

            await sock.sendMessage(sender, { 

                text: 'Example: .mp3 shape of you' 

            });

            return;

        }

        

        await sock.sendMessage(sender, {

            text: `🎵 _Getting: ${query}_`,

            quoted: msg

        });

        

        // Search

        const search = await yts(query);

        if (!search.videos.length) return;

        

        const video = search.videos[0];

        const videoId = video.videoId;

        

        // Use alternative API for better results

        const apiUrl = `https://api.download-lagu-mp3.com/@api/button/mp3/${videoId}`;

        

        // Try to get download link from alternative source

        await sock.sendMessage(sender, {

            audio: { url: `https://www.youtube.com/watch?v=${videoId}` },

            mimetype: 'audio/mpeg',

            fileName: `${video.title.substring(0, 20)}.mp3`

        });

        

    } catch (error) {

        await sock.sendMessage(sender, {

            text: '❌ Try: .song command instead',

            quoted: msg

        });

    }

}
            
                else if (command.startsWith('.vedio ')) {
                    try{
                        const query= text.substring(7).trim()
                        if(!query){
                            await sock.sendMessage(sender, {
                                text:'please provide a valid search'});
                            return;
                            }
                        await sock.sendMessage(sender, {
                            text:`🎥 searching ${query}...`
                        })
                        const search = await yts(query);
                        const video = search.videos[0]
                        const videoId= video.videoId
                        
                        const apiUrl= `https://api.download-lagu-mp4.com/@api/button/mp4/${videoId}`
                        await sock.sendMessage(sender, {
                            video:{url:`https://www.youtube.com/watch?v=${videoId}` },
                            fileName:`${video.title.substring(0, 20)}.mp4`
                            })

                    }catch(error){
                     await sock.sendMessage(sender, {
                        text:'Error something went wrong'
                        })
                        return;
 }
                    }
                //================== 🎵 SONG COMMAND ==================

if (command === "!song") {

    const query = args.join(" ")

    if (!query) {

        return sock.sendMessage(sender, {

            text: "❌ Usage:\n#song <song name>"

        })

    }

    try {

        await sock.sendMessage(sender, {

            text: "🔎 Searching YouTube...\n🎧 Downloading audio..."

        })

        const search = await yts(query)

        if (!search.videos.length) {

            return sock.sendMessage(sender, {

                text: "❌ No results found."

            })

        }

        const video = search.videos[0]

        const file = `song_${Date.now()}.mp3`

        // yt-dlp command

        const cmdYTDLP = `

yt-dlp -x --audio-format mp3 \

-o "${file}" "${video.url}"

        `.trim()

        exec(cmdYTDLP, async (err) => {

            if (err || !fs.existsSync(file)) {

                console.error(err)

                return sock.sendMessage(sender, {

                    text: "⚠️ trying to transfer audio please wait 🖐️.... "

                })

            }

            const audio = fs.readFileSync(file)

            await sock.sendMessage(sender, {

                audio: audio,

                mimetype: "audio/mpeg",

                fileName: `${video.title}.mp3`

            })

            fs.unlinkSync(file)

        })

    } catch (e) {

        console.error(e)

        sock.sendMessage(sender, {

            text: `❌ Error downloading song.

> powered by Ian`

        })

    }
    //================== 📹 VIDEO COMMAND ==================
if (command=== "!video") {
    const query = args.join(" ")
    if (!query) {
        return sock.sendMessage(sender, {
            text: "❌ Usage:\n#video <video name>"
        })
    }

    try {
        await sock.sendMessage(sender, {
            text: "🔎 Searching YouTube...\n⬇️ Downloading video..."
        })

        const search = await yts(query)
        if (!search.videos || !search.videos.length) {
            return sock.sendMessage(sender, {
                text: "❌ No video results found."
            })
        }

        const video = search.videos[0]
        const file = `./temp/video_${Date.now()}.mp4`

        // Download video with yt-dlp (best quality under WhatsApp limit)
        const cmdYTDLP = `yt-dlp -f "best[height<=720][filesize<50M]" -o "${file}" "${video.url}"`

        exec(cmdYTDLP, async (error, stdout, stderr) => {
            if (error) {
                console.error('Video download error:', error)
                return sock.sendMessage(sender, {
                    text: "❌ Failed to download video. Try another video."
                })
            }

            if (!fs.existsSync(file)) {
                return sock.sendMessage(sender, {
                    text: "❌ Video file not found."
                })
            }

            const stats = fs.statSync(file)
            if (stats.size > 18 * 1024 * 1024) { // 15MB limit
                fs.unlinkSync(file)
                return sock.sendMessage(sender, {
                    text: "❌ Video too large for WhatsApp. Try a shorter video."
                })
            }

            try {
                const videoBuffer = fs.readFileSync(file)
                
                await sock.sendMessage(sender, {
                    video: videoBuffer,
                    caption: `🎬 ${video.title}\n⏱️ ${video.timestamp || video.duration}\n👤 ${video.author.name}`
                })

                fs.unlinkSync(file)
                
            } catch (fileError) {
                console.error('Video file error:', fileError)
                sock.sendMessage(sender, {
                    text: "❌ Error sending video."
                })
                if (fs.existsSync(file)) fs.unlinkSync(file)
            }
        })

    } catch (e) {
        console.error('Video search error:', e)
        sock.sendMessage(sender, {
            text: "❌ Error searching for video."
        })
    }
}
                
                else if (command === '.ping') {
                    await sock.sendMessage(sender, { 
                         react: {

            text: '🚅', // Can use any emoji

            key: msg.key

        }
      }),

                        await sock.sendMessage(sender, {
                        
                        text: '╭───── *CRΞΛTIVΞ HUB* ────╮\n'+

'│     💍```Pong```                                       │\n'+

'🛥️Running: 2.00ms_                          │\n'+

'│                                                          │\n'+

'│                                                          │\n'+

'╰──────────────────• ╯\n'+
                              `Time: ${new Date().toLocaleTimeString()}`+'\n'+
                       ' > Powered by IanRop CRΞΛTIVΞ HUB'
                    });
                }
                // This makes the bot reply to the user's message (swipe left style)

else if (command === '.replyme') {

    await sock.sendMessage(sender, {
        
        text: 'This is a reply to your message! 👈',
        quoted:msg.key

     // This creates the swipe-left reply

    });

}
                else if (command === '-hi') {

    await reactAndReply(sock, sender, msg, '👋', 'Hello there!');

}
                // This replies to a specific user's message in group

else if (command === '.reply') {

    // Check if it's a group

    if (sender.endsWith('@g.us')) {

        // Get the participant who sent the message

        const participant = msg.key.participant || sender;

        

        await sock.sendMessage(sender, {

            text: `Replying to @${participant.split('@')[0]}`,

            mentions: [participant], // This mentions the user

            quoted: msg // This makes it swipe-right reply to THEIR message

        });

    }

}
                else if (command === '.') {
                    await sock.sendMessage(sender, { 
                        text:'❌ *Error*:type .menu to see commands'
                    });
                } else if (command=== '.alive') {
                    await sock.sendMessage(sender, {
                        text: ' ╭───────── *CRΞΛTIVΞ HUB* ──────╮\n'+
                        '│ *BOT Alive :24/7* ☑️'+
                        '╰────────────────────────╯',
                        quoted:msg // 
                    });
                }else if (command=== '.game') {

                    // Default response for other messages
                    await sock.sendMessage(sender, { 
                        text: '🎯*choose a number between 1-9*?'
                    });
                                    
                 const answers = [1,2,3,4,5,6,7,8,9];
                    if (text=== answers) {
                        await sock.sendMessage(sender, {
                            text:'Add by 2\n  multiply by 2\n Subtact by 2 \n divide by that number you chose \n *REPLY WITH "okay"to continue'
                        });
                    }
                    const response = ['yeah','okay'];
                     if (text=== response) {
                        await sock.sendMessage(sender,{
                            text:'Is your answer 0'
                        })
                    }
                    
                }
// ADD MEMBER TO GROUP
else if (command.startsWith('.add ')) {
    try {
        // Check if it's a group
        if (!sender.endsWith('@g.us')) {
            await sock.sendMessage(sender, {
                text: '❌ This command only works in groups!'
            });
            return;
        }

        // Get the number to add
        const number = text.substring(5).trim();
        
        if (!number) {
            await sock.sendMessage(sender, {
                text: '❌ Please provide a number\n\nExample: `.add 6281234567890`'
            });
            return;
        }

        // Clean the number
        let cleanNumber = number.replace(/[^0-9]/g, '');
        
        // Add country code if needed (62 for Indonesia)
        if (!cleanNumber.startsWith('+') && cleanNumber.length <= 15) {
            cleanNumber = '' + cleanNumber;
        }
        
        const userJid = cleanNumber + '@s.whatsapp.net';
        
        await sock.sendMessage(sender, {
            text: `📨 Adding ${cleanNumber} to group...`,
            quoted: msg // 
        });
        
        // Add user to group
        const response = await sock.groupParticipantsUpdate(
            sender,
            [userJid],
            'add'
        );
        
        if (response[0].status === 'success') {
            await sock.sendMessage(sender, {
                text: `✅ Successfully added ${cleanNumber} to the group!`,
                quoted: msg // 
            });
        } else {
            await sock.sendMessage(sender, {
                text: `❌ Failed to add ${cleanNumber}. They might have privacy settings enabled.`
            });
        }
        
    } catch (error) {
        console.error('Add error:', error);
        await sock.sendMessage(sender, {
            text: `❌ Error: ${error.message}\n\nMake sure:\n1. I am admin in this group\n2. The number is correct\n3. The user hasn't blocked me`
        });
    }
}

// REMOVE MEMBER FROM GROUP
else if (command.startsWith('.remove ')) {
    try {
        // Check if it's a group
        if (!sender.endsWith('@g.us')) {
            await sock.sendMessage(sender, {
                text: '❌ This command only works in groups!',
                quoted: msg // 
            });
            return;
        }

        // Get the number or @mention
        let target = text.substring(8).trim();
        
        if (!target) {
            await sock.sendMessage(sender, {
                text: '❌ Please provide a number or @mention\n\nExample: `.remove 6281234567890`\nExample: `.remove @mention`'
            });
            return;
        }

        let userJid;
        
        // If @mention is used
        if (target.includes('@')) {
            const mentionMatch = target.match(/(\d+)@s\.whatsapp\.net/);
            if (mentionMatch) {
                userJid = mentionMatch[0];
            } else {
                // Extract from @ symbol
                const number = target.replace('@', '').replace(/[^0-15]/g, '');
                if (number) {
                    userJid = number + '@s.whatsapp.net';
                }
            }
        } else {
            // Regular number
            let cleanNumber = target.replace(/[^0-14]/g, '');
            if (!cleanNumber.startsWith('+') && cleanNumber.length <= 15) {
                cleanNumber = '+' + cleanNumber;
            }
            userJid = cleanNumber + '@s.whatsapp.net';
        }

        if (!userJid) {
            await sock.sendMessage(sender, {
                text: '❌ Invalid number format'
            });
            return;
        }

        // Get group metadata to check if user is in group
        const groupMetadata = await sock.groupMetadata(sender);
        const participants = groupMetadata.participants.map(p => p.id);
        
        if (!participants.includes(userJid)) {
            await sock.sendMessage(sender, {
                text: `❌ This user is not in the group!`
            });
            return;
        }

        await sock.sendMessage(sender, {
            text: `🗑️ Removing user from group...`,
            quoted: msg // 
        });
        
        // Remove user from group
        const response = await sock.groupParticipantsUpdate(
            sender,
            [userJid],
            'remove'
        );
        
        if (response[0].status === 'success') {
            await sock.sendMessage(sender, {
                text: `✅ Successfully removed user from the group!`
            });
        } else {
            await sock.sendMessage(sender, {
                text: `❌ Failed to remove user. I need admin privileges.`
            });
        }
        
    } catch (error) {
        console.error('Remove error:', error);
        await sock.sendMessage(sender, {
            text: `❌ Error: ${error.message}\n\nMake sure:\n1. I am admin in this group\n2. I have permission to remove members\n3. You are not trying to remove the group owner`
        });
    }
}

// REMOVE BY REPLY (alternative method)
else if (command === '.remove' || command === '.kick') {
    try {
        // Check if it's a group
        if (!sender.endsWith('@g.us')) {
            await sock.sendMessage(sender, {
                text: '❌ This command only works in groups!'
            });
            return;
        }

        // Check if message is a reply
        if (!msg.message?.extendedTextMessage?.contextInfo?.participant) {
            await sock.sendMessage(sender, {
                text: '❌ Please reply to a message of the user you want to remove\n\nOr use: `.remove 6281234567890`',
                quoted: msg // 
            });
            return;
        }

        const userJid = msg.message.extendedTextMessage.contextInfo.participant;
        const userNumber = userJid.split('@')[0];
        
        await sock.sendMessage(sender, {
            text: `🗑️ Removing @${userNumber} from group...`,
            quoted: msg // 
        });
        
        // Remove user from group
        const response = await sock.groupParticipantsUpdate(
            sender,
            [userJid],
            'remove'
        );
        
        if (response[0].status === 'success') {
            await sock.sendMessage(sender, {
                text: `✅ Successfully removed @${userNumber} from the group!`,
                mentions: [userJid]
            });
        } else {
            await sock.sendMessage(sender, {
                text: `❌ Failed to remove @${userNumber}. I need admin privileges.`,
                mentions: [userJid]
            });
        }
        
    } catch (error) {
        console.error('Remove error:', error);
        await sock.sendMessage(sender, {
            text: `❌ Error removing user: ${error.message}`
        });
    }
}
                // VOICE GENERATION COMMAND
else if (command.startsWith('.voice ')) {
    try {
        const text = text.substring(7).trim();
        
        if (!text) {
            await sock.sendMessage(sender, {
                text: '❌ Please provide text for voice generation\n\nExample: `.voice Hello everyone, how are you?`',
                quoted: msg // 
            });
            return;
        }
        
        if (text.length > 500) {
            await sock.sendMessage(sender, {
                text: '❌ Text too long! Maximum 500 characters.',
                quoted: msg // 
            });
            return;
        }
        
        await sock.sendMessage(sender, {
            text: `🔊 Generating voice message...\n\nText: "${text.substring(0, 50)}${text.length > 50 ? '...' : ''}"`,
            quoted: msg // 
        });
        
        // Using Google TTS API
        const language = 'en'; // Default English
        const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(text)}&tl=${language}&client=tw-ob`;
        
        // Send as audio message
        await sock.sendMessage(sender, {
            audio: { url: ttsUrl },
            mimetype: 'audio/mpeg',
            ptt: true, // Push to talk (voice message)
            fileName: 'voice_message.mp3'
        });
        
    } catch (error) {
        console.error('Voice generation error:', error);
        await sock.sendMessage(sender, {
            text: '❌ Error generating voice. Please try again with shorter text.',
            quoted: msg // 
        });
    }
}

// VOICE WITH LANGUAGE SELECTION
else if (command.startsWith('.voice-')) {
    try {
        // Extract language code and text
        const parts = text.split(' ');
        const langCode = parts[0].substring(7); // Get language code after .voice-
        const messageText = parts.slice(1).join(' ');
        
        if (!messageText) {
            await sock.sendMessage(sender, {
                text: '❌ Please provide text\n\nExample: `.voice-en Hello`\nExample: `.voice-es Hola`\n\nAvailable languages:\nen, es, fr, de, it, pt, ru, ja, ko, ar'
            });
            return;
        }
        
        // Language codes mapping
        const languages = {
            'en': 'English',
            'es': 'Spanish',
            'fr': 'French',
            'de': 'German',
            'it': 'Italian',
            'pt': 'Portuguese',
            'ru': 'Russian',
            'ja': 'Japanese',
            'ko': 'Korean',
            'ar': 'Arabic',
            'hi': 'Hindi',
            'id': 'Indonesian'
        };
        
        const langName = languages[langCode] || 'Unknown';
        
        await sock.sendMessage(sender, {
            text: `🔊 Generating ${langName} voice message...`,
            quoted: msg // 
        });
        
        const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(messageText)}&tl=${langCode}&client=tw-ob`;
        
        await sock.sendMessage(sender, {
            audio: { url: ttsUrl },
            mimetype: 'audio/mpeg',
            ptt: true,
            fileName: `voice_${langCode}.mp3`,
            caption: `📢 *${langName} Voice Message*\n\n${messageText}\n\nLanguage: ${langName} (${langCode})`
        });
        
    } catch (error) {
        console.error('Multi-language voice error:', error);
        await sock.sendMessage(sender, {
            text: '❌ Error generating voice. Invalid language code or network issue.'
        });
    }
}

// VOICE HELP COMMAND
else if (command === '.voice' || command === '.tts') {
    await sock.sendMessage(sender, {
        text: '🔊 *VOICE GENERATOR HELP*\n\n' +
              'Usage:\n' +
              '• `.voice [text]` - Generate English voice\n' +
              '• `.voice-[lang] [text]` - Generate voice in specific language\n\n' +
              'Examples:\n' +
              '• `.voice Hello world`\n' +
              '• `.voice-es Hola amigos`\n' +
              '• `.voice-fr Bonjour tout le monde`\n\n' +
              'Available languages:\n' +
              '• en - English 🇺🇸\n' +
              '• es - Spanish 🇪🇸\n' +
              '• fr - French 🇫🇷\n' +
              '• de - German 🇩🇪\n' +
              '• it - Italian 🇮🇹\n' +
              '• pt - Portuguese 🇵🇹\n' +
              '• ru - Russian 🇷🇺\n' +
              '• ja - Japanese 🇯🇵\n' +
              '• ko - Korean 🇰🇷\n' +
              '• ar - Arabic 🇸🇦\n' +
              '• hi - Hindi 🇮🇳\n' +
              '• id - Indonesian 🇮🇩\n\n' +
              'Max 500 characters per message.',
        quoted: msg // 
    });
}
                else if (command === '.react') {

    // React with 👍 to the message

    await sock.sendMessage(sender, {

        react: {

            text: '👍', // Can use any emoji

            key: msg.key

        }

    });

}
                
                
                else if (command === '.reply') {

    // This replies to the user's message

    await sock.sendMessage(sender, {

        text: 'This is a reply to your message!',

        quoted: msg // This makes it a reply

    });

}
                
                
                

                else if(command==='.poll'){
                    await sock.sendMessage(sender,{
                        poll:{name:'what do you prefer?',
                              values:['programming','animating'],
                              selectable:1
                              }
                        })
                    }
                
                else if (command.startsWith('.profile')) {
    // Extract number from command
    const parts = text.split(' ');
    
    if (parts.length < 2) {
        await sock.sendMessage(sender, {
            text: '❌ *Usage:*\n.profile 6281234567890\n.profile @mention\n.profile (for your own profile)'
        });
        return;
    }
    
    let targetNumber = parts[1];
    
    // If @mention is used, extract the number from mention
    if (targetNumber.includes('@')) {
        // Extract number from mention format
        const mentionMatch = targetNumber.match(/(\d+)@s\.whatsapp\.net/);
        if (mentionMatch) {
            targetNumber = mentionMatch[1];
        }
    }
    
    // Clean the number
    targetNumber = targetNumber.replace(/[^0-9]/g, '');
    
    if (!targetNumber) {
        await sock.sendMessage(sender, {
            text: '❌ Invalid number format'
        });
        return;
    }
    
    // Format to WhatsApp JID
    let targetJid;
    if (targetNumber.includes('@s.whatsapp.net')) {
        targetJid = targetNumber;
    } else {
        // Add country code if not present (example: 62 for Indonesia)
        if (!targetNumber.startsWith('+') && targetNumber.length <= 15) {
            targetNumber = '' + targetNumber; // Change to your country code
        }
        targetJid = targetNumber + '@s.whatsapp.net';
    }
    
    try {
        // Show processing message
        await sock.sendMessage(sender, {
            text: `🔍 Fetching profile picture for ${targetNumber}...`
        });
        
        // Get profile picture
        const ppUrl = await sock.profilePictureUrl(targetJid, 'image');
        
        if (ppUrl) {
            // Send profile picture with caption
            await sock.sendMessage(sender, {
                image: { url: ppUrl },
                caption: `📸 *Profile Picture*\n\n👤 Number: ${targetNumber}\n✅ Profile found\n\nRequested by: ${sender.split('@')[0]}`+ '\n\n > Developed By IanRop'
            });
        } else {
            await sock.sendMessage(sender, {
                text: `❌ No profile picture found for ${targetNumber}\n\nThey might not have set a profile picture or their privacy settings don't allow it.`
            });
        }
        
    } catch (error) {
        console.error('Profile picture error:', error);
        
        if (error.message.includes('404') || error.message.includes('not found')) {
            await sock.sendMessage(sender, {
                text: `❌ No profile picture found for ${targetNumber}\n\nPossible reasons:\n• No profile picture set\n• Privacy settings\n• Invalid number\n• Not in your contacts`
            });
        } else {
            await sock.sendMessage(sender, {
                text: `❌ Error fetching profile: ${error.message}`
            });
        }
    }
}

// Add this case too - for own profile
else if (command === '.profile' || command === '.pp') {
    // Get user's own profile
    try {
        const userJid = sock.user?.id || sender;
        const ppUrl = await sock.profilePictureUrl(userJid, 'image');
        
        if (ppUrl) {
            await sock.sendMessage(sender, {
                image: { url: ppUrl },
                caption: `📸 *Your Profile Picture*\n\n👤 Your number: ${userJid.split('@')[0]}\n✅ Profile found`
            });
        } else {
            await sock.sendMessage(sender, {
                text: '❌ You don\'t have a profile picture set.\n\nSet a profile picture in WhatsApp settings.'
            });
        }
        
    } catch (error) {
        await sock.sendMessage(sender, {
            text: '❌ Error fetching your profile picture'
        });
    }
}
else if (text === '.jokes') {
    const jokes = [
        "*How many programmers does it take to change a light bulb?* None because it's a software issue!",
        "*Why do many people prefer dark mode?* Because light mode brings bugs!",
        "*Why do Java developers wear glasses?* Because they can't C#!",
        "*What's a programmer's favorite hangout spot?* The Foo Bar!",
        "*Why was the JavaScript developer sad?* Because he didn't Node how to Express himself!",
        "*Why do programmers always mix up Halloween and Christmas?* Because Oct 31 == Dec 25!",
        "*What do you call a programmer from Finland?* Nerdic!",
        "*Why did the programmer quit his job?* Because he didn't get arrays!",
        "*How do you comfort a JavaScript bug?* You console it!",
        "*What's the object-oriented way to become wealthy?* Inheritance!",
        "*Why did the developer go broke?* Because he used up all his cache!",
        "*What's a programmer's favorite place in the house?* The function room!",
        "*Why do programmers prefer dark chocolate?* Because it's bitter-sweet, like their code reviews!",
        "*What do you call a programmer who doesn't comment code?* A mystery writer!",
        "*Why did the developer get fired from the calendar factory?* He took a day off!",
        "*What's a computer's favorite beat?* An algorithm!",
        "*Why did the computer go to the doctor?* It had a virus!",
        "*What do you call 8 hobbits?* A hobbyte!",
        "*Why don't programmers like nature?* It has too many bugs!",
        "*What's a programmer's favorite music?* Al-gor-rhythms!",
        "*Why did the programmer get stuck in the shower?* The instructions said: lather, rinse, repeat!",
        "*What's a programmer's favorite exercise?* Code-lates!",
        "*Why do programmers hate coffee?* Because it's Java!",
        "*What's a developer's favorite game?* Hide and SQL!"
    ];
    
    let randomJokes = jokes[Math.floor(Math.random() * jokes.length)];
    
    await sock.sendMessage(sender, {
        text: `📅 *Daily Jokes*\n\n${randomJokes}\n\n> Developed By *Ian Rop*`
    });
}
                else if (command === '.tagall') {

    try {

        // Check if it's a group

        if (!sender.endsWith('@g.us')) {

            await sock.sendMessage(sender, {

                text: '❌ This command only works in groups!'

            });

            return;

        }

        // Get group metadata

        const groupMetadata = await sock.groupMetadata(sender);

        const participants = groupMetadata.participants;

        

        if (participants.length === 0) {

            await sock.sendMessage(sender, {

                text: '❌ No members found in this group!'

            });

            return;

        }

        // Create tag message

        let tagMessage = `📢 *MENTION ALL*\n\n`;

        tagMessage += `👥 *Total Members:* ${participants.length}\n\n > Developed by ianrop`;

        

        // Create mentions array

        const mentions = [];

        

        // Add each participant with their number

        participants.forEach((participant, index) => {

            const jid = participant.id;

            const number = jid.split('@')[0];

            tagMessage += `${index + 1}. @${number}\n`;

            mentions.push(jid);

        });

        

        tagMessage += `\n📌 Mentioned by: @${msg.key.participant ? msg.key.participant.split('@')[0] : sender.split('@')[0]}`;

        

        // Send message with mentions

        await sock.sendMessage(sender, {

            text: tagMessage,

            mentions: mentions

        });

        

    } catch (error) {

        console.error('Tagall error:', error);

        await sock.sendMessage(sender, {

            text: '❌ Error tagging members. Make sure I am admin in this group!'

        });

    }

}
                else if (command === '.popular') {

                    await sock.sendMessage(sender, {

                        text: '🎵 *Searching trending songs...*'

                    });

                    

                    try {

                        const popularSongs = await getPopularSongs();

                        

                        if (popularSongs.length === 0) {

                            await sock.sendMessage(sender, {

                                text: '❌ No trending songs found. Try again later.'

                            })
                        }
                        

                        

                        let songsText = '🔥 *TRENDING SONGS*\n\n';

                        

                        popularSongs.forEach((song, index) => {

                            songsText += `${index + 1}. *${song.title}*\n`;

                            songsText += `   👤 ${song.artist.name}\n`;

                            songsText += `   💿 ${song.album.title}\n`;

                            songsText += `   ⏱️ ${formatDuration(song.duration)}\n`;

                            songsText += `   🎧 Preview: ${song.preview ? 'Available ✅' : 'Not available'}\n\n`;

                        });

                        

                        songsText += '\n💡 *Tips:*\n';

                        songsText += '• Use `.music [song name]` to search\n';

                        songsText += '• Use `.song [song name]` to download\n';

                        

                        await sock.sendMessage(sender, { text: songsText });

                        

                    } catch (error) {

                        await sock.sendMessage(sender, {

                            text: '❌ Error fetching trending songs. Try `.music [song name]` instead.'

                        });

                    }

                }
                else if (command.startsWith('.music ')) {

                    const query = text.substring(7).trim();

                    

                    if (!query) {

                        await sock.sendMessage(sender, {

                            text: '❌ Please provide a search query\n\nExample: `.music shape of you`'

                        });

                        return;

                    }

                    

                    await sock.sendMessage(sender, {

                        text: `🔍 Searching Deezer for: *${query}*...`

                    });

                    

                    try {

                        const songs = await searchDeezerMusic(query);

                        
                        if (!songs || songs.length === 0) {

                            await sock.sendMessage(sender, {

                                text: `❌ No results found for: *${query}*\n\nTry a different search term.`

                            });

                        }

                        

                        let resultsText = `🎵 *DEEZER SEARCH RESULTS*\n\n"${query}"\n\n`;

                        

                        songs.forEach((song, index) => {

                            resultsText += `${index + 1}. *${song.title}*\n`;

                            resultsText += `   👤 ${song.artist.name}\n`;

                            resultsText += `   💿 ${song.album.title}\n`;

                            resultsText += `   ⏱️ ${formatDuration(song.duration)}\n`;

                            

                            if (song.preview) {

                                resultsText += `   🎧 Preview: Available ✅\n`;

                            } else {

                                resultsText += `   🎧 Preview: Not available\n`;

                            }

                            

                            resultsText += '\n';

                        });

                        

                        resultsText += '\n💡 *How to use:*\n';

                        resultsText += '• Use `.song [song name]` to download\n';

                        resultsText += '• Use `.popular` for trending songs\n';

                        resultsText += '• Try specific searches: `.music ed sheeran perfect`\n\n';

                        resultsText += 'Powered by *Deezer API* 🎶';

                        

                        await sock.sendMessage(sender, { text: resultsText });

                        

                    } catch (error) {

                        await sock.sendMessage(sender, {

                            text: '❌ Error searching music. Please try again later.'

                        });

                    }

                }
else if (command.startsWith('.yts ')) {
    const query = text.substring(5).trim();
    
    if (!query) {
        await sock.sendMessage(sender, {
            text: '❌ Please provide search query\n\nExample: .yts shape of you'
        });
        return;
    }
    
    await sock.sendMessage(sender, {
        text: `🔍 Searching YouTube for: "${query}"...`
    });
    
    try {
        const searchResult = await yts(query);
        
        if (!searchResult.videos.length) {
            await sock.sendMessage(sender, {
                text: `❌ No results for: "${query}"`
            });
            return;
        }
        
        const videos = searchResult.videos.slice(0, 5);
        let resultsText = `🎬 *YouTube Search Results*\n\n"${query}"\n\n`;
        
        videos.forEach((video, index) => {
            resultsText += `${index + 1}. *${video.title}*\n`;
            resultsText += `   👤 ${video.author.name}\n`;
            resultsText += `   ⏱️ ${video.timestamp} | 👁️ ${video.views}\n`;
            resultsText += `   💿 Download: .song ${video.videoUrl}\n\n`;
        });
        
        resultsText += `💡 *Tip:* Use \`.song ${query}\` to download the most popular result`;
        
        await sock.sendMessage(sender, { text: resultsText });
        
    } catch (error) {
        await sock.sendMessage(sender, {
            text: '❌ Search error. Try again.'
        });
    }
}
else if (command.startsWith('.song ')) {
    const query = text.substring(6).trim();
    
    if (!query) {
        await sock.sendMessage(sender, {
            text: '❌ Please provide a song name\n\nExample: .song shape of you'
        });
        return;
    }
    
    // Show searching message
    const searchingMsg = await sock.sendMessage(sender, {
        text: `🔍 Searching: "${query}"...\n⏳ Getting most popular result...`
    });
    
    try {
        // Search YouTube
        const searchResult = await yts(query);
        
        if (!searchResult.videos.length) {
            await sock.sendMessage(sender, {
                text: `❌ No results found for: "${query}"`
            });
            return;
        }
        
        // Get most popular video (sorted by views)
        const videos = searchResult.videos.sort((a, b) => b.views - a.views);
        const video = videos[0];
        
        // Show song info
        const infoText = `🎵 *Song Found!*\n\n` +
                        `📌 *Title:* ${video.title}\n` +
                        `👤 *Artist:* ${video.author.name}\n` +
                        `👁️ *Views:* ${video.views.toLocaleString()}\n` +
                        `⏱️ *Duration:* ${video.timestamp}\n` +
                        `📅 *Uploaded:* ${video.ago}\n\n` +
                        `⏳ *Downloading audio...*`;
        
        await sock.sendMessage(sender, {
            text: infoText
        });
        
        // Get video info for thumbnail
        const videoInfo = await ytdl.getInfo(video.videoId);
        
        // Create temp folder
        const tempDir = './temp_audio';
        if (!fs.existsSync(tempDir)) {
            fs.mkdirSync(tempDir, { recursive: true });
        }
        
        const audioPath = path.join(tempDir, `${video.videoId}.mp3`);
        
        // Download audio
        await new Promise((resolve, reject) => {
            const audioStream = ytdl(video.videoId, {
                filter: 'audioonly',
                quality: 'lowestaudio'
            });
            
            const writeStream = fs.createWriteStream(audioPath);
            
            audioStream.pipe(writeStream);
            
            writeStream.on('finish', resolve);
            writeStream.on('error', reject);
        });
        
        // Check file size (Lunes.host has limits)
        const stats = fs.statSync(audioPath);
        const fileSizeMB = stats.size / (1024 * 1024);
        
        if (fileSizeMB > 50) { // 50MB limit for Lunes.host
            fs.unlinkSync(audioPath);
            await sock.sendMessage(sender, {
                text: '❌ File too large (max 50MB). Try a shorter song.'
            });
            return;
        }
        
        // Send audio with poster and buttons
        await sock.sendMessage(sender, {
            audio: {
                url: audioPath
            },
            mimetype: 'audio/mpeg',
            fileName: `${video.title.substring(0, 100)}.mp3`,
            thumbnail: video.thumbnail,
            footer: 'Creative Hub Music Bot',
            buttons: [
                {
                    buttonId: 'download_audio',
                    buttonText: { displayText: '🎵 Download Audio' },
                    type: 1
                },
                {
                    buttonId: 'search_again',
                    buttonText: { displayText: '🔍 Search Another' },
                    type: 1
                }
            ]
        });
        
        // Also send alternative formats/text version
        await sock.sendMessage(sender, {
            text: `📥 *Download Formats*\n\n` +
                  `🎵 *Audio MP3:* ${video.title}\n` +
                  `⏱️ Duration: ${video.timestamp}\n` +
                  `💿 Quality: 128kbps\n` +
                  `📊 Size: ${fileSizeMB.toFixed(2)} MB\n\n` +
                  `*Other commands:*\n` +
                  `• .song [name] - Download another song\n` +
                  `• .yts [query] - Search videos\n` +
                  `• .menu - Show all commands\n\n` +
                  `⚠️ *Note:* Downloaded for personal use only`
        });
        
        // Clean up temp file after sending
        setTimeout (() => {
            try {
                if (fs.existsSync(audioPath)) {
                    fs.unlinkSync(audioPath);
                    console.log('Cleaned up temp audio:', video.videoId);
                }
            } catch (e) {
                console.log('Cleanup error:', e.message);
            }
        }, 15000);
        
    } catch (error) {
        console.error('Song download error:', error);
        
        let errorMsg = '❌ Error downloading song\n\n';
        
        if (error.message.includes('timeout')) {
            errorMsg += '⚠️ Request timeout. Try again later.';
        } else if (error.message.includes('network')) {
            errorMsg += '⚠️ Network error. Check your connection.';
        } else if (error.message.includes('copyright')) {
            errorMsg += '⚠️ Copyright restriction. Cannot download this song.';
        } else if (error.message.includes('unavailable')) {
            errorMsg += '⚠️ Video unavailable in your region.';
        } else {
            errorMsg += `Error: ${error.message}`;
        }
        
        await sock.sendMessage(sender, {
            text: errorMsg
        });
    }
}
                else if (text === '.quote') {

                    const quotes = [

                        "The only way to do great work is to love what you do.",

                        "Innovation distinguishes between a leader and a follower.",

                        "Stay hungry, stay foolish.",

                        "Your time is limited, don't waste it living someone else's life."

                    ];

                    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];

                    

                    await sendMessageWithButton(sock, sender,

                        '💬 *Daily Quote*\n\n' +

                        `"${randomQuote}"\n\n` +

                        '─\nHave a great day! 🌟',

                        "📺 Join Creative Hub"

                    );

                }

                

                

                } catch (error) {
                console.error('Error handling message:', error);
            }
        });
        
        // Handle errors
        sock.ev.on('connection.update', (update) => {
            if (update.error) {
                console.error('Connection error:', update.error);
            }
        });
        
        console.log('✅ Bot initialized successfully');
        console.log('⏳ Waiting for QR code...');
        
    } catch (error) {
        console.error('❌ Error starting bot:', error);
        
        // Try to restart on error
        console.log('🔄 Restarting in 10 seconds...');
        setTimeout(() => {
            startBot();
        }, 10000);
    }
}

// Start the bot
startBot().catch(error => {
    console.error('Fatal error:', error);
    console.log('Trying to restart in 30 seconds...');
    setTimeout(() => {
        startBot();
    }, 30000);
});

// Keep-alive message
let minutes = 0;
setInterval(() => {
    minutes += 5;
    console.log(`⏱️ Bot has been running for ${minutes} minutes on Lunes.host`);
}, 300000);

console.log('🤖 WhatsApp Bot Process Started');
console.log('✨ Waiting for QR code to appear...');
console.log('📱 Scan the QR code with WhatsApp to connect');