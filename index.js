/**
 * Node.js Classroom End Flow: Token Revocation and Channel Closure
 * Demonstrates secure teardown of active connections and token invalidation.
 */

// Mock Token Store (Simulating Redis or Database)
const activeTokens = new Set([
    'token_student_123',
    'token_teacher_456',
    'token_guest_789'
]);

// Mock Active WebSockets / Communication Channels
class ChannelManager {
    constructor() {
        this.channels = new Map();
    }

    addConnection(channelId, socket) {
        if (!this.channels.has(channelId)) {
            this.channels.set(channelId, new Set());
        }
        this.channels.get(channelId).add(socket);
    }

    // Close all active data streams and sockets for a given classroom
    closeChannel(channelId) {
        if (this.channels.has(channelId)) {
            const sockets = this.channels.get(channelId);
            console.log(`[Channel] Closing ${sockets.size} active connections for classroom: ${channelId}`);
            for (const socket of sockets) {
                socket.terminate();
            }
            this.channels.delete(channelId);
            console.log(`[Channel] Classroom ${channelId} channels successfully destroyed.`);
        } else {
            console.log(`[Channel] No active channels found for classroom: ${channelId}`);
        }
    }
}

// Mock Socket implementation
class MockSocket {
    constructor(id) {
        this.id = id;
        this.isTerminated = false;
    }
    terminate() {
        this.isTerminated = true;
        console.log(`  -> Socket ${this.id} terminated.`);
    }
}

// Token Revocation Service
function revokeTokens(tokensToRevoke) {
    console.log('\n[Security] Initiating token revocation sequence...');
    tokensToRevoke.forEach(token => {
        if (activeTokens.has(token)) {
            activeTokens.delete(token);
            console.log(`  -> Token revoked and blacklisted: ${token}`);
        } else {
            console.log(`  -> Token already invalid or not found: ${token}`);
        }
    });
}

// --- SIMULATION OF CLASSROOM END FLOW ---
async function endClassroomSession(classId, tokens)
{
    console.log(`=== STARTING END FLOW FOR CLASSROOM: ${classId} ===\n`);

    // Step 1: Terminate active communication channels (WebSockets/WebRTC)
    channelManager.closeChannel(classId);

    // Step 2: Revoke active session tokens to prevent reuse
    revokeTokens(tokens);

    console.log(`\n=== CLASSROOM ${classId} TERMINATED SAFELY ===`);
}

// Setup mock environment
const channelManager = new ChannelManager();
const classroomId = 'math-101';

// Simulate participants connecting
channelManager.addConnection(classroomId, new MockSocket('student_123_sock'));
channelManager.addConnection(classroomId, new MockSocket('teacher_456_sock'));

// Execute the end flow when class finishes
const tokensToInvalidate = ['token_student_123', 'token_teacher_456'];

endClassroomSession(classroomId, tokensToInvalidate);
