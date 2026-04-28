'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Key, ChevronDown } from 'lucide-react';

interface Message {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
}

const MODELS = [
    // OpenAI
    { label: 'GPT-4.1',                value: 'gpt-4.1',                                     provider: 'OpenAI'    },
    { label: 'GPT-4.1 Mini',           value: 'gpt-4.1-mini',                                provider: 'OpenAI'    },
    { label: 'GPT-4o Mini',            value: 'gpt-4o-mini',                                 provider: 'OpenAI'    },
    // Groq
    { label: 'Llama 3.3 70B',          value: 'llama-3.3-70b-versatile',                     provider: 'Groq'      },
    { label: 'Llama 3.1 8B',           value: 'llama-3.1-8b-instant',                        provider: 'Groq'      },
    // Gemini
    { label: 'Gemini 2.5 Flash',       value: 'gemini-2.5-flash',                            provider: 'Gemini'    },
    { label: 'Gemini 2.5 Flash Lite',  value: 'gemini-2.5-flash-lite',                       provider: 'Gemini'    },
    // Mistral
    { label: 'Mistral Large',          value: 'mistral-large-latest',                        provider: 'Mistral'   },
    { label: 'Mistral Small',          value: 'mistral-small-latest',                        provider: 'Mistral'   },
    // Bedrock — Claude
    { label: 'Claude 3.5 Sonnet',      value: 'anthropic.claude-3-5-sonnet-20241022-v2:0',   provider: 'Bedrock'   },
    // Bedrock — Nova 2 Global (try first)
    { label: 'Nova 2 Pro (Global)',     value: 'global.amazon.nova-2-pro-v1:0',               provider: 'Bedrock'   },
    { label: 'Nova 2 Lite (Global)',    value: 'global.amazon.nova-2-lite-v1:0',              provider: 'Bedrock'   },
    { label: 'Nova 2 Micro (Global)',   value: 'global.amazon.nova-2-micro-v1:0',             provider: 'Bedrock'   },
    // Bedrock — Nova 2 US (if global has quota issues)
    { label: 'Nova 2 Pro (US)',         value: 'us.amazon.nova-2-pro-v1:0',                   provider: 'Bedrock'   },
    { label: 'Nova 2 Lite (US)',        value: 'us.amazon.nova-2-lite-v1:0',                  provider: 'Bedrock'   },
    { label: 'Nova 2 Micro (US)',       value: 'us.amazon.nova-2-micro-v1:0',                 provider: 'Bedrock'   },
    // Bedrock — Nova 2 EU
    { label: 'Nova 2 Pro (EU)',         value: 'eu.amazon.nova-2-pro-v1:0',                   provider: 'Bedrock'   },
    { label: 'Nova 2 Lite (EU)',        value: 'eu.amazon.nova-2-lite-v1:0',                  provider: 'Bedrock'   },
    { label: 'Nova 2 Micro (EU)',       value: 'eu.amazon.nova-2-micro-v1:0',                 provider: 'Bedrock'   },
    // Bedrock — Nova 2 Asia Pacific
    { label: 'Nova 2 Pro (AP)',         value: 'ap.amazon.nova-2-pro-v1:0',                   provider: 'Bedrock'   },
    { label: 'Nova 2 Lite (AP)',        value: 'ap.amazon.nova-2-lite-v1:0',                  provider: 'Bedrock'   },
    { label: 'Nova 2 Micro (AP)',       value: 'ap.amazon.nova-2-micro-v1:0',                 provider: 'Bedrock'   },
];

const API_URL = 'https://061cuzi4s7.execute-api.ap-south-1.amazonaws.com/chat';

export default function Twin() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [sessionId, setSessionId] = useState<string>('');
    const [selectedModel, setSelectedModel] = useState(MODELS[0].value);
    const [apiKey, setApiKey] = useState('');
    const [showApiKey, setShowApiKey] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Check if selected model is Bedrock (no API key needed)
    const isBedrock = MODELS.find(m => m.value === selectedModel)?.provider === 'Bedrock';

    const canSend = input.trim() && !isLoading && (isBedrock || apiKey.trim());

    const sendMessage = async () => {
        if (!canSend) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: input,
            timestamp: new Date(),
        };

        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    message: input,
                    model: selectedModel,
                    api_key: isBedrock ? 'bedrock' : apiKey,
                    session_id: sessionId || undefined,
                }),
            });

            if (!response.ok) throw new Error('Failed to send message');

            const data = await response.json();

            if (!sessionId) {
                setSessionId(data.session_id);
            }

            const assistantMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: data.response,
                timestamp: new Date(),
            };

            setMessages(prev => [...prev, assistantMessage]);
        } catch (error) {
            console.error('Error:', error);
            const errorMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: 'Sorry, I encountered an error. Please try again.',
                timestamp: new Date(),
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    return (
        <div className="flex flex-col h-full bg-gray-50 rounded-lg shadow-lg">
            {/* Header */}
            <div className="bg-gradient-to-r from-slate-700 to-slate-800 text-white p-4 rounded-t-lg">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                    <Bot className="w-6 h-6" />
                    AI Digital Twin
                </h2>
                <p className="text-sm text-slate-300 mt-1">Your AI course companion</p>
            </div>

            {/* Model + API Key config */}
            <div className="border-b border-gray-200 p-3 bg-white flex flex-col gap-2">

                {/* Model selector */}
                <div className="flex items-center gap-2">
                    <label className="text-xs text-gray-500 w-16 shrink-0">Model</label>
                    <div className="relative flex-1">
                        <select
                            value={selectedModel}
                            onChange={(e) => {
                                setSelectedModel(e.target.value);
                                setApiKey('');      // clear key when switching provider
                                setMessages([]);    // clear chat on model change
                                setSessionId('');
                            }}
                            className="w-full appearance-none px-3 py-1.5 pr-8 border border-gray-300 rounded-lg text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-slate-500 bg-white"
                        >
                            {['OpenAI', 'Groq', 'Gemini', 'Mistral', 'Bedrock'].map(provider => (
                                <optgroup key={provider} label={provider}>
                                    {MODELS.filter(m => m.provider === provider).map(m => (
                                        <option key={m.value} value={m.value}>{m.label}</option>
                                    ))}
                                </optgroup>
                            ))}
                        </select>
                        <ChevronDown className="absolute right-2 top-2 w-4 h-4 text-gray-400 pointer-events-none" />
                    </div>
                </div>

                {/* API Key — always visible, disabled for Bedrock */}
                <div className={`flex items-center gap-2 transition-opacity duration-200 ${isBedrock ? 'opacity-40 pointer-events-none' : 'opacity-100'}`}>
                    <label className="text-xs text-gray-500 w-16 shrink-0">API Key</label>
                    <div className="relative flex-1">
                        <Key className="absolute left-2 top-2 w-4 h-4 text-gray-400" />
                        <input
                            type={showApiKey ? 'text' : 'password'}
                            value={isBedrock ? '' : apiKey}
                            onChange={(e) => setApiKey(e.target.value)}
                            placeholder={isBedrock ? 'Not needed for Bedrock' : `Enter your ${MODELS.find(m => m.value === selectedModel)?.provider} API key`}
                            disabled={isBedrock}
                            className="w-full pl-8 pr-16 py-1.5 border border-gray-300 rounded-lg text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-slate-500 disabled:bg-gray-50"
                        />
                        {!isBedrock && (
                            <button
                                onClick={() => setShowApiKey(v => !v)}
                                className="absolute right-2 top-1 text-xs text-slate-500 hover:text-slate-700 px-1 py-0.5"
                            >
                                {showApiKey ? 'Hide' : 'Show'}
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 && (
                    <div className="text-center text-gray-500 mt-8">
                        <Bot className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                        <p>Hello! I&apos;m your Digital Twin.</p>
                        <p className="text-sm mt-2">Select a model and enter your API key to start.</p>
                    </div>
                )}

                {messages.map((message) => (
                    <div
                        key={message.id}
                        className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                        {message.role === 'assistant' && (
                            <div className="flex-shrink-0">
                                <div className="w-8 h-8 bg-slate-700 rounded-full flex items-center justify-center">
                                    <Bot className="w-5 h-5 text-white" />
                                </div>
                            </div>
                        )}

                        <div
                            className={`max-w-[70%] rounded-lg p-3 ${
                                message.role === 'user'
                                    ? 'bg-slate-700 text-white'
                                    : 'bg-white border border-gray-200 text-gray-800'
                            }`}
                        >
                            <p className="whitespace-pre-wrap">{message.content}</p>
                            <p className={`text-xs mt-1 ${message.role === 'user' ? 'text-slate-300' : 'text-gray-500'}`}>
                                {message.timestamp.toLocaleTimeString()}
                            </p>
                        </div>

                        {message.role === 'user' && (
                            <div className="flex-shrink-0">
                                <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center">
                                    <User className="w-5 h-5 text-white" />
                                </div>
                            </div>
                        )}
                    </div>
                ))}

                {isLoading && (
                    <div className="flex gap-3 justify-start">
                        <div className="flex-shrink-0">
                            <div className="w-8 h-8 bg-slate-700 rounded-full flex items-center justify-center">
                                <Bot className="w-5 h-5 text-white" />
                            </div>
                        </div>
                        <div className="bg-white border border-gray-200 rounded-lg p-3">
                            <div className="flex space-x-2">
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100" />
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200" />
                            </div>
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="border-t border-gray-200 p-4 bg-white rounded-b-lg">
                {!isBedrock && !apiKey.trim() && (
                    <p className="text-xs text-amber-600 mb-2">Enter your API key above to start chatting.</p>
                )}
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyPress}
                        placeholder="Type your message..."
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-600 focus:border-transparent text-gray-800"
                        disabled={isLoading || (!isBedrock && !apiKey.trim())}
                    />
                    <button
                        onClick={sendMessage}
                        disabled={!canSend}
                        className="px-4 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        <Send className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </div>
    );
}
