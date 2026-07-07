<?php
use PHPUnit\Framework\TestCase;
use App\Utils\JwtUtil;

class JwtUtilTest extends TestCase {
    public function testGenerateAndValidateJwt() {
        $payload = ['id' => 1, 'email' => 'test@example.com'];
        $token = JwtUtil::generate($payload);

        $this->assertIsString($token);
        
        $decoded = JwtUtil::validate($token);
        
        $this->assertIsArray($decoded);
        $this->assertEquals(1, $decoded['id']);
        $this->assertEquals('test@example.com', $decoded['email']);
        $this->assertArrayHasKey('exp', $decoded);
    }

    public function testInvalidJwt() {
        $token = "invalid.token.string";
        $decoded = JwtUtil::validate($token);
        
        $this->assertFalse($decoded);
    }
}
