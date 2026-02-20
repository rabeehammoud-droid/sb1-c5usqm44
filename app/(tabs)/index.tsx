import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useState } from 'react';
import { Menu, X } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'expo-router';

export default function HomeScreen() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, signOut } = useAuth();
  const router = useRouter();

  const handleLoginPress = () => {
    setMenuOpen(false);
    router.push('/auth/login');
  };

  const handlePaymentMethodPress = () => {
    setMenuOpen(false);
    router.push('/payment-methods');
  };

  const handleLogout = async () => {
    try {
      await signOut();
      setMenuOpen(false);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>Infinite</Text>
        <TouchableOpacity onPress={() => setMenuOpen(!menuOpen)} style={styles.menuButton}>
          {menuOpen ? (
            <X size={28} color="#000" />
          ) : (
            <Menu size={28} color="#000" />
          )}
        </TouchableOpacity>
      </View>

      {menuOpen && (
        <View style={styles.menu}>
          {!user ? (
            <TouchableOpacity style={styles.menuItem} onPress={handleLoginPress}>
              <Text style={styles.menuItemText}>Login / Sign Up</Text>
            </TouchableOpacity>
          ) : (
            <>
              <View style={styles.menuItem}>
                <Text style={styles.menuItemText}>Logged in as:</Text>
                <Text style={styles.menuItemSubtext}>{user.email}</Text>
              </View>
              <TouchableOpacity style={styles.menuItem} onPress={handlePaymentMethodPress}>
                <Text style={styles.menuItemText}>Payment Methods</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
                <Text style={[styles.menuItemText, styles.logoutText]}>Logout</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      )}

      <ScrollView style={styles.content}>
        <View style={styles.hero}>
          <Text style={styles.heroTitle}>Welcome to Infinite</Text>
          <Text style={styles.heroSubtitle}>
            Your marketplace for buying and selling anything
          </Text>
        </View>

        <View style={styles.features}>
          <View style={styles.featureCard}>
            <Text style={styles.featureTitle}>Buy Products</Text>
            <Text style={styles.featureDescription}>
              Browse thousands of products from sellers worldwide
            </Text>
          </View>

          <View style={styles.featureCard}>
            <Text style={styles.featureTitle}>Sell Anything</Text>
            <Text style={styles.featureDescription}>
              List your products and reach millions of buyers
            </Text>
          </View>

          <View style={styles.featureCard}>
            <Text style={styles.featureTitle}>Secure Payments</Text>
            <Text style={styles.featureDescription}>
              Add your payment method for quick and secure transactions
            </Text>
          </View>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  logo: {
    fontSize: 32,
    fontWeight: '700',
    color: '#000',
    letterSpacing: 1,
  },
  menuButton: {
    padding: 5,
  },
  menu: {
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    paddingVertical: 10,
  },
  menuItem: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  menuItemText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  menuItemSubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  logoutText: {
    color: '#dc3545',
  },
  content: {
    flex: 1,
  },
  hero: {
    padding: 30,
    backgroundColor: '#fff',
    marginBottom: 20,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#000',
    marginBottom: 10,
  },
  heroSubtitle: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
  },
  features: {
    padding: 20,
  },
  featureCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  featureTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000',
    marginBottom: 8,
  },
  featureDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
});
