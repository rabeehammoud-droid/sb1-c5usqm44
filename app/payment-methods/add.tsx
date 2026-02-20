import { View, Text, StyleSheet, TextInput, TouchableOpacity, ActivityIndicator, ScrollView, Alert } from 'react-native';
import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';

type PaymentType = 'card' | 'wallet';

export default function AddPaymentMethodScreen() {
  const [paymentType, setPaymentType] = useState<PaymentType>('card');
  const [cardNumber, setCardNumber] = useState('');
  const [walletAddress, setWalletAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();
  const router = useRouter();

  const handleSubmit = async () => {
    if (!user) {
      setError('Please login to add payment methods');
      return;
    }

    if (paymentType === 'card') {
      if (!cardNumber.trim()) {
        setError('Please enter card number');
        return;
      }

      const cleanCardNumber = cardNumber.replace(/\s/g, '');
      if (cleanCardNumber.length < 13 || cleanCardNumber.length > 19) {
        setError('Please enter a valid card number');
        return;
      }

      const lastFour = cleanCardNumber.slice(-4);

      try {
        setLoading(true);
        setError(null);

        const { error: insertError } = await supabase
          .from('payment_methods')
          .insert({
            user_id: user.id,
            payment_type: 'card',
            card_last_four: lastFour,
            is_default: false,
          });

        if (insertError) throw insertError;

        Alert.alert('Success', 'Card added successfully', [
          { text: 'OK', onPress: () => router.back() },
        ]);
      } catch (err) {
        console.error('Error adding card:', err);
        setError('Failed to add card. Please try again.');
      } finally {
        setLoading(false);
      }
    } else {
      if (!walletAddress.trim()) {
        setError('Please enter wallet address');
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const { error: insertError } = await supabase
          .from('payment_methods')
          .insert({
            user_id: user.id,
            payment_type: 'wallet',
            wallet_address: walletAddress.trim(),
            is_default: false,
          });

        if (insertError) throw insertError;

        Alert.alert('Success', 'Wallet added successfully', [
          { text: 'OK', onPress: () => router.back() },
        ]);
      } catch (err) {
        console.error('Error adding wallet:', err);
        setError('Failed to add wallet. Please try again.');
      } finally {
        setLoading(false);
      }
    }
  };

  const formatCardNumber = (text: string) => {
    const cleaned = text.replace(/\D/g, '');
    const chunks = cleaned.match(/.{1,4}/g) || [];
    return chunks.join(' ').substr(0, 23);
  };

  if (!user) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft size={24} color="#000" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Add Payment Method</Text>
        </View>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Please login to add payment methods</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add Payment Method</Text>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.form}>
          <Text style={styles.sectionTitle}>Select Payment Type</Text>

          <View style={styles.typeSelector}>
            <TouchableOpacity
              style={[
                styles.typeButton,
                paymentType === 'card' && styles.typeButtonActive,
              ]}
              onPress={() => setPaymentType('card')}
            >
              <Text
                style={[
                  styles.typeButtonText,
                  paymentType === 'card' && styles.typeButtonTextActive,
                ]}
              >
                Credit Card
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.typeButton,
                paymentType === 'wallet' && styles.typeButtonActive,
              ]}
              onPress={() => setPaymentType('wallet')}
            >
              <Text
                style={[
                  styles.typeButtonText,
                  paymentType === 'wallet' && styles.typeButtonTextActive,
                ]}
              >
                Wallet
              </Text>
            </TouchableOpacity>
          </View>

          {error && (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {paymentType === 'card' ? (
            <View style={styles.formGroup}>
              <Text style={styles.label}>Card Number</Text>
              <TextInput
                style={styles.input}
                placeholder="1234 5678 9012 3456"
                value={cardNumber}
                onChangeText={(text) => setCardNumber(formatCardNumber(text))}
                keyboardType="numeric"
                maxLength={23}
                editable={!loading}
              />
              <Text style={styles.hint}>Enter your Mastercard number</Text>
            </View>
          ) : (
            <View style={styles.formGroup}>
              <Text style={styles.label}>Wallet Address</Text>
              <TextInput
                style={styles.input}
                placeholder="0x1234567890abcdef..."
                value={walletAddress}
                onChangeText={setWalletAddress}
                autoCapitalize="none"
                editable={!loading}
              />
              <Text style={styles.hint}>Enter your electronic wallet address</Text>
            </View>
          )}

          <TouchableOpacity
            style={[styles.submitButton, loading && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.submitButtonText}>Add Payment Method</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    padding: 5,
    marginRight: 15,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000',
  },
  content: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  form: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
    marginBottom: 15,
  },
  typeSelector: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 30,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 8,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#e0e0e0',
    alignItems: 'center',
  },
  typeButtonActive: {
    backgroundColor: '#000',
    borderColor: '#000',
  },
  typeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  typeButtonTextActive: {
    color: '#fff',
  },
  errorBanner: {
    backgroundColor: '#fee',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  errorText: {
    color: '#dc3545',
    fontSize: 14,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 14,
    fontSize: 16,
    color: '#000',
  },
  hint: {
    fontSize: 12,
    color: '#666',
    marginTop: 6,
  },
  submitButton: {
    backgroundColor: '#000',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
});
