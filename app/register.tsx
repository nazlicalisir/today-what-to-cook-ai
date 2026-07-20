import { useRouter } from 'expo-router';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { auth } from '../firebaseConfig';

export default function RegisterScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();

  const isValidEmail = (value: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  };

  const handleRegister = async () => {
    const cleanEmail = email.trim();
    const cleanPassword = password.trim();

    if (!cleanEmail || !cleanPassword) {
      Alert.alert('Eksik Bilgi', 'Lütfen e-posta ve şifre alanlarını doldur.');
      return;
    }

    if (!isValidEmail(cleanEmail)) {
      Alert.alert(
        'Geçersiz E-posta',
        'Lütfen geçerli bir e-posta adresi gir. Örnek: isim@gmail.com'
      );
      return;
    }

    if (cleanPassword.length < 6) {
      Alert.alert('Geçersiz Şifre', 'Şifre en az 6 karakter olmalı.');
      return;
    }

    try {
      await createUserWithEmailAndPassword(auth, cleanEmail, cleanPassword);
      Alert.alert('Başarılı', 'Kayıt oluşturuldu.');
      router.replace('/(tabs)/profile');
    } catch (error: any) {
      if (error.code === 'auth/email-already-in-use') {
        Alert.alert('Kayıt Hatası', 'Bu e-posta adresiyle daha önce hesap oluşturulmuş.');
      } else if (error.code === 'auth/invalid-email') {
        Alert.alert('Geçersiz E-posta', 'Lütfen geçerli bir e-posta adresi gir.');
      } else if (error.code === 'auth/weak-password') {
        Alert.alert('Geçersiz Şifre', 'Şifre en az 6 karakter olmalı.');
      } else {
        Alert.alert('Kayıt Hatası', 'Kayıt oluşturulurken bir sorun oluştu.');
      }
    }
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.formContent}>
          <Text allowFontScaling={false} style={styles.logo}>
            🍳 Bugün Ne Pişirsem?
          </Text>

          <Text allowFontScaling={false} style={styles.subtitle}>
            Yeni hesap oluştur
          </Text>

          <TextInput
            allowFontScaling={false}
            placeholder="E-posta"
            placeholderTextColor="#6B5E55"
            value={email}
            onChangeText={setEmail}
            style={styles.input}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <TextInput
            allowFontScaling={false}
            placeholder="Şifre"
            placeholderTextColor="#6B5E55"
            value={password}
            onChangeText={setPassword}
            style={styles.input}
            secureTextEntry
          />

          <TouchableOpacity style={styles.button} onPress={handleRegister}>
            <Text allowFontScaling={false} style={styles.buttonText}>
              Kayıt Ol
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.outline]}
            onPress={() => router.replace('/(tabs)/profile')}
          >
            <Text allowFontScaling={false} style={styles.outlineText}>
              Girişe Dön
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFF5E1',
  },
  keyboardView: {
    flex: 1,
  },
  formContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 28,
  },
  logo: {
    fontSize: 26,
    fontWeight: '900',
    color: '#E67E22',
    textAlign: 'center',
    marginBottom: 14,
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: 28,
    color: '#5A4A40',
    fontSize: 16,
    fontWeight: '800',
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: '#D8C7B7',
    paddingHorizontal: 16,
    paddingVertical: 15,
    borderRadius: 13,
    marginBottom: 12,
    fontSize: 15,
    color: '#2A211D',
    fontWeight: '800',
  },
  button: {
    backgroundColor: '#E67E22',
    paddingVertical: 16,
    borderRadius: 13,
    alignItems: 'center',
    marginTop: 14,
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#E67E22',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '900',
    fontSize: 16,
  },
  outlineText: {
    color: '#E67E22',
    fontWeight: '900',
    fontSize: 16,
  },
});